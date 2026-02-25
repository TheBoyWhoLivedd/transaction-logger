import express from 'express';
import { extractImageData, extractVoiceData } from '../controllers/aiControllers';
import { upload, uploadFile, handleMulterError } from '../controllers/fileUploadController';
import { attachUserId } from '../middlewares/attachUserId';
import { ClerkExpressRequireAuth } from '@clerk/clerk-sdk-node';
import { checkSubscription, aiRouteRateLimit } from '../middlewares/subscriptionMiddleware';

const aiRouter = express.Router();

aiRouter.post('/', ClerkExpressRequireAuth(), attachUserId, checkSubscription, aiRouteRateLimit, upload.array('file'), uploadFile, extractImageData);

aiRouter.post(
  '/voice',
  ClerkExpressRequireAuth(),
  attachUserId,
  checkSubscription,
  aiRouteRateLimit,
  upload.array('file'),
  uploadFile,
  extractVoiceData,
);

aiRouter.use(handleMulterError);

export default aiRouter;
