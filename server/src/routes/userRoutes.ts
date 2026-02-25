import express from 'express';
import { createUser } from '../controllers/usersController';
import { ClerkExpressRequireAuth } from '@clerk/clerk-sdk-node';

const userRouter = express.Router();

userRouter.post('/', ClerkExpressRequireAuth(), createUser);

export default userRouter;
