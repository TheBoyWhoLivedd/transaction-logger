import express from 'express';
import Logger from '../utils/logger';

export const verifyWebhookSignature = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const secretHash = process.env.FLW_SECRET_HASH;

  if (!secretHash) {
    Logger.error('FLW_SECRET_HASH environment variable is not configured');
    return res.status(500).end();
  }

  const signature = req.headers['verif-hash'];

  if (!signature || signature !== secretHash) {
    Logger.warn('Invalid Flutterwave webhook signature received');
    return res.status(401).end();
  }

  next();
};
