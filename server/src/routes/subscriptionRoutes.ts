import express from 'express';
import { cancelSubscription, getSubscriptionDetails, createSubscription } from '../controllers/subscriptionsController';
import { attachUserId } from '../middlewares/attachUserId';
import { ClerkExpressRequireAuth } from '@clerk/clerk-sdk-node';

const subscriptionRouter = express.Router();

subscriptionRouter.post('/cancel', ClerkExpressRequireAuth(), attachUserId, cancelSubscription);
subscriptionRouter.get('/details', ClerkExpressRequireAuth(), attachUserId, getSubscriptionDetails);
// Add the new route for creating a subscription
subscriptionRouter.post('/create', ClerkExpressRequireAuth(), attachUserId, createSubscription);

export default subscriptionRouter;
