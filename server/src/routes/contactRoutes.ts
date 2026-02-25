import express from 'express';
import { sendContactMessage } from '../controllers/contactController';
import { ClerkExpressRequireAuth } from '@clerk/clerk-sdk-node';

const contactRouter = express.Router();

contactRouter.post('/', ClerkExpressRequireAuth(), sendContactMessage);

export default contactRouter;
