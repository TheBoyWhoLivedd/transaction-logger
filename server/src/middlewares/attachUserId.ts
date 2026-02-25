import { Request, Response, NextFunction } from 'express';
import { prisma } from '../app';
import { RequireAuthProp } from '@clerk/clerk-sdk-node';
import { AppError, handleError, HttpStatusCode } from '../helpers/error';
import Logger from '../utils/logger';

export const attachUserId = async (req: Request, res: Response, next: NextFunction) => {
  const authRequest = req as RequireAuthProp<Request>;

  const clerkId = authRequest.auth.userId;

  try {
    let user = null;
    let attempts = 0;
    const maxAttempts = 3;

    while (!user && attempts < maxAttempts) {
      user = await prisma.user.findUnique({
        where: { clerkId },
        include: {
          subscriptions: true,
        },
      });

      if (!user) {
        attempts++;
        if (attempts < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }
    }

    if (!user) {
      Logger.warn(`User not found for clerkId: ${clerkId} after ${maxAttempts} attempts`);
      return handleError(
        new AppError(HttpStatusCode.NOT_FOUND, 'User not found', true, { clerkId }),
        res,
      );
    }

    req.user = user;
    Logger.debug(`Attached User ID: ${req.user.id}`);
    next();
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return handleError(
      new AppError(HttpStatusCode.INTERNAL_SERVER, `Failed to fetch user: ${message}`, true, { clerkId }),
      res,
    );
  }
};
