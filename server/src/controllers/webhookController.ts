import { Request, Response } from 'express';
import { Webhook } from 'svix';
import { prisma } from '../app';
import { AppError, handleError, HttpStatusCode } from '../helpers/error';
import { flw } from './subscriptionsController';
import Logger from '../utils/logger';

export const handleUserCreatedWebhook = async (req: Request, res: Response) => {
  const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    return res.status(500).json({ error: 'Webhook secret not configured' });
  }

  const headers = req.headers;

  // Ensure the payload is a Buffer
  const payload = req.body;

  if (!Buffer.isBuffer(payload)) {
    Logger.error('Clerk webhook payload is not a Buffer');
    return res.status(400).json({ error: 'Invalid payload format' });
  }

  const svix_id = Array.isArray(headers['svix-id']) ? headers['svix-id'][0] : headers['svix-id'];
  const svix_timestamp = Array.isArray(headers['svix-timestamp']) ? headers['svix-timestamp'][0] : headers['svix-timestamp'];
  const svix_signature = Array.isArray(headers['svix-signature']) ? headers['svix-signature'][0] : headers['svix-signature'];

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return res.status(400).json({ error: 'Missing Svix headers' });
  }

  const webhook = new Webhook(WEBHOOK_SECRET);

  interface UserCreatedEvent {
    type: 'user.created';
    data: {
      id: string;
      first_name: string;
      last_name: string;
      email_addresses: { email_address: string }[];
    };
  }

  let event: UserCreatedEvent;

  try {
    event = webhook.verify(payload, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    }) as UserCreatedEvent;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    Logger.error('Error verifying Clerk webhook', { error: message });
    return res.status(400).json({
      success: false,
      message: 'Webhook verification failed',
    });
  }

  if (event.type === 'user.created') {
    const { id, first_name, last_name, email_addresses } = event.data;
    Logger.info('Processing user.created webhook', { clerkId: id, email: email_addresses[0]?.email_address });
    const email = email_addresses[0].email_address;

    try {
      const user = await prisma.user.create({
        data: {
          email,
          name: `${first_name} ${last_name}`,
          clerkId: id,
        },
      });
      Logger.info('User created via webhook', { userId: user.id, clerkId: id });
      return res.status(201).json({ message: 'User created successfully', user });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      Logger.error('Failed to create user via webhook', { clerkId: id, error: message });
      const error = new AppError(HttpStatusCode.INTERNAL_SERVER, `Failed to create user: ${message}`, true);
      return handleError(error, res);
    }
  }

  return res.status(200).json({ message: 'Webhook received but no action taken' });
};

export const handleFlutterwaveWebhook = async (req: Request, res: Response) => {
  // Signature verification is handled by the verifyWebhookSignature middleware

  const event = req.body;
  Logger.info('Received Flutterwave webhook event', { eventType: event.event });

  try {
    switch (event.event) {
      case 'subscription.created':
        Logger.info('Subscription created event received', { data: event.data });
        break;
      case 'subscription.cancelled':
        await handleSubscriptionCancelled(event.data);
        break;
      default:
        Logger.info('Unhandled Flutterwave event type', { eventType: event.event });
    }

    res.status(200).end();
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    Logger.error('Error processing Flutterwave webhook', { error: message });
    res.status(500).end();
  }
};

async function handleSubscriptionCancelled(data: { id: number }) {
  try {
    // Idempotency: check if subscription exists and is already cancelled
    const existingSubscription = await prisma.subscription.findUnique({
      where: { subscriptionId: data.id.toString() },
    });

    if (!existingSubscription) {
      Logger.warn('Webhook received for unknown subscription', { subscriptionId: data.id });
      return;
    }

    if (existingSubscription.status === 'cancelled') {
      Logger.info('Subscription already cancelled, skipping duplicate webhook', { subscriptionId: data.id });
      return;
    }

    // Verify with Flutterwave
    const response = await flw.Subscription.get({ id: data.id.toString() });

    if (response.data[0].status === 'cancelled') {
      const createdAt = new Date(response.data[0].created_at);
      const endDate = new Date(createdAt.getTime() + 30 * 24 * 60 * 60 * 1000);

      await prisma.subscription.update({
        where: { subscriptionId: data.id.toString() },
        data: {
          status: 'cancelled',
          cancelAtPeriodEnd: true,
          endDate: endDate,
        },
      });
      Logger.info('Subscription cancelled in database via webhook', { subscriptionId: data.id });
    } else {
      Logger.info('Subscription not cancelled on Flutterwave, skipping', {
        subscriptionId: data.id,
        currentStatus: response.data[0].status,
      });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    Logger.error('Error handling subscription cancellation webhook', { subscriptionId: data.id, error: message });
    throw err;
  }
}
