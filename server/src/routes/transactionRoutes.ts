import express from 'express';
import {
  getAllTransactions,
  getTransactionsByUserId,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getSummary,
} from '../controllers/transactionsController';
import { attachUserId } from '../middlewares/attachUserId';
import { ClerkExpressRequireAuth } from '@clerk/clerk-sdk-node';

const transactionRouter = express.Router();

transactionRouter.get('/', ClerkExpressRequireAuth(), attachUserId, getAllTransactions);
transactionRouter.get('/:id', ClerkExpressRequireAuth(), attachUserId, getTransactionsByUserId);
transactionRouter.post('/', ClerkExpressRequireAuth(), attachUserId, createTransaction);
transactionRouter.put('/:id', ClerkExpressRequireAuth(), attachUserId, updateTransaction);
transactionRouter.delete('/:id', ClerkExpressRequireAuth(), attachUserId, deleteTransaction);

transactionRouter.get('/summary/:id', ClerkExpressRequireAuth(), attachUserId, getSummary);

export default transactionRouter;
