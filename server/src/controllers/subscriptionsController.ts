import { Request, Response } from 'express';
import Flutterwave from 'flutterwave-node-v3';
import { prisma } from '../app';
import { AppError, handleError, HttpStatusCode } from '../helpers/error';
import Logger from '../utils/logger';

export const flw = new Flutterwave(process.env.FLW_PUBLIC_KEY, process.env.FLW_SECRET_KEY);

export const createSubscription = async (req: Request, res: Response) => {
  const user = req.user;
  if (!user) {
    return handleError(new AppError(HttpStatusCode.UNAUTHORIZED, 'User not authenticated'), res);
  }

  const { id: userId } = user;
  const { flutterwaveResponse, planId } = req.body;

  try {
    // Verify the subscription with Flutterwave
    const response = await flw.Subscription.get({ plan: planId, email: flutterwaveResponse.customer.email });

    if (response.status !== 'success' || !response.data || response.data.length === 0) {
      Logger.warn('Flutterwave subscription verification failed', {
        userId,
        planId,
        flutterwaveStatus: response.status,
        dataLength: response.data?.length ?? 0,
      });
      return handleError(
        new AppError(HttpStatusCode.BAD_REQUEST, 'Payment verification failed: no active subscription found on Flutterwave', true, { planId }),
        res,
      );
    }

    const latestSubscription = response.data[0];

    if (latestSubscription.status !== 'active') {
      Logger.warn('Flutterwave subscription is not active', {
        userId,
        subscriptionStatus: latestSubscription.status,
      });
      return handleError(
        new AppError(HttpStatusCode.BAD_REQUEST, 'Payment verification failed: subscription is not active', true, {
          subscriptionStatus: latestSubscription.status,
        }),
        res,
      );
    }

    // Idempotency: check if this subscription already exists
    const existingSubscription = await prisma.subscription.findUnique({
      where: { subscriptionId: latestSubscription.id.toString() },
    });

    if (existingSubscription) {
      Logger.info('Subscription already exists, returning existing record', { subscriptionId: existingSubscription.subscriptionId });
      return res.status(200).json({ subscription: existingSubscription });
    }

    const subscription = await prisma.subscription.create({
      data: {
        userId,
        subscriptionId: latestSubscription.id.toString(),
        planId,
        status: 'active',
        startDate: new Date(latestSubscription.created_at),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    res.status(201).json({ subscription });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    Logger.error('Error creating subscription', { userId, error: message });
    return handleError(
      new AppError(HttpStatusCode.INTERNAL_SERVER, 'Failed to create subscription', true, { userId }),
      res,
    );
  }
};

export const cancelSubscription = async (req: Request, res: Response) => {
  const user = req.user;
  if (!user) {
    return handleError(new AppError(HttpStatusCode.UNAUTHORIZED, 'User not authenticated'), res);
  }

  const { id: userId } = user;

  try {
    const subscription = await prisma.subscription.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    if (!subscription) {
      return handleError(
        new AppError(HttpStatusCode.NOT_FOUND, 'Subscription not found', true, { userId }),
        res,
      );
    }

    const response = await flw.Subscription.cancel({ id: subscription.subscriptionId });

    if (response.status === 'error') {
      return handleError(
        new AppError(HttpStatusCode.BAD_REQUEST, response.message || 'Failed to cancel subscription on payment provider', true),
        res,
      );
    }

    const createdAt = new Date(response.data.created_at);
    const endDate = new Date(createdAt.getTime() + 30 * 24 * 60 * 60 * 1000);

    const updatedSubscription = await prisma.subscription.update({
      where: { subscriptionId: subscription.subscriptionId },
      data: {
        status: 'cancelled',
        cancelAtPeriodEnd: true,
        endDate: endDate,
      },
    });

    res.status(200).json(updatedSubscription);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    Logger.error('Error canceling subscription', { userId, error: message });
    return handleError(
      new AppError(HttpStatusCode.INTERNAL_SERVER, 'Failed to cancel subscription', true, { userId }),
      res,
    );
  }
};

export const getSubscriptionDetails = async (req: Request, res: Response) => {
  const user = req.user;
  if (!user) {
    return handleError(new AppError(HttpStatusCode.UNAUTHORIZED, 'User not authenticated'), res);
  }

  const { id: userId, email } = user;

  try {
    const subscription = await prisma.subscription.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    if (!subscription) {
      return res.status(200).json({ userCreatedAt: user.createdAt });
    }

    const response = await flw.Subscription.get({ plan: subscription.planId, email, id: subscription.subscriptionId });
    res.status(200).json({ ...response.data[0], userCreatedAt: user.createdAt });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    Logger.error('Error fetching subscription details', { userId, error: message });
    return handleError(
      new AppError(HttpStatusCode.INTERNAL_SERVER, 'Failed to fetch subscription details', true, { userId }),
      res,
    );
  }
};
