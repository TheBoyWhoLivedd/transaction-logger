import express from 'express';
import { handleFlutterwaveWebhook, handleUserCreatedWebhook } from '../controllers/webhookController';
import bodyParser from 'body-parser';
import { verifyWebhookSignature } from '../middlewares/verifySignature';

const webhookRouter = express.Router();

webhookRouter.post('/webhooks/clerk', bodyParser.raw({ type: 'application/json' }), handleUserCreatedWebhook);

webhookRouter.post('/webhooks/flutterwave', bodyParser.json(), verifyWebhookSignature, handleFlutterwaveWebhook);

export default webhookRouter;
