import { Request, Response, NextFunction } from 'express';
import { prisma } from '../app';
import { AppError, handleError, HttpStatusCode } from '../helpers/error';
import rateLimit from 'express-rate-limit';
import Logger from '../utils/logger';

// Active subscription rate limiter
const activeRateLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again tomorrow.' },
  keyGenerator: (req) => req.user?.id || '',
});

// Trial subscription rate limiter
const trialRateLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  max: 10,
  message: { error: 'Too many requests, please try again tomorrow or upgrade your plan.' },
  keyGenerator: (req) => req.user?.id || '',
});

export const checkSubscription = async (req: Request, res: Response, next: NextFunction) => {
  const user = req.user;

  if (!user) {
    return res.status(401).json({ error: 'User not authenticated' });
  }

  try {
    const subscription = await prisma.subscription.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });

    const now = new Date();
    const trialEndDate = new Date(user.createdAt);
    trialEndDate.setDate(trialEndDate.getDate() + 7);

    Logger.debug(`Subscription check for user ${user.id}`, {
      hasSubscription: !!subscription,
      subscriptionStatus: subscription?.status,
      trialEndDate: trialEndDate.toISOString(),
    });

    if (
      subscription &&
      (subscription.status === 'active' || (subscription.status === 'cancelled' && subscription.endDate && now <= subscription.endDate))
    ) {
      req.body.subscriptionType = 'active';
    } else if (now <= trialEndDate) {
      req.body.subscriptionType = 'trial';
    } else {
      return handleError(
        new AppError(HttpStatusCode.FORBIDDEN, 'No active subscription or trial. Please subscribe to continue.'),
        res,
      );
    }

    next();
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return handleError(
      new AppError(HttpStatusCode.INTERNAL_SERVER, `Failed to check subscription: ${message}`, true),
      res,
    );
  }
};

export const aiRouteRateLimit = (req: Request, res: Response, next: NextFunction) => {
  Logger.debug(`AI rate limit check — subscription type: ${req.body.subscriptionType}`);
  if (req.body.subscriptionType === 'active') {
    activeRateLimiter(req, res, next);
  } else if (req.body.subscriptionType === 'trial') {
    trialRateLimiter(req, res, next);
  } else {
    return res.status(403).json({ error: 'No active subscription or trial' });
  }
};
