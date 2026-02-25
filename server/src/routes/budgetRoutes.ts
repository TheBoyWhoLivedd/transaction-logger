import express from 'express';
import { getBudgetsByUserId, createBudget, updateBudget, deleteBudget, getBudgetDetails } from '../controllers/budgetsController';
import { attachUserId } from '../middlewares/attachUserId';
import { ClerkExpressRequireAuth } from '@clerk/clerk-sdk-node';

const budgetRouter = express.Router();

// budgetRouter.get('/', ClerkExpressRequireAuth(), attachUserId, getAllBudgets);
budgetRouter.get('/details', ClerkExpressRequireAuth(), attachUserId, getBudgetDetails);
budgetRouter.get('/:id', ClerkExpressRequireAuth(), attachUserId, getBudgetsByUserId);
budgetRouter.post('/', ClerkExpressRequireAuth(), attachUserId, createBudget);
budgetRouter.put('/:id', ClerkExpressRequireAuth(), attachUserId, updateBudget);
budgetRouter.delete('/:id', ClerkExpressRequireAuth(), attachUserId, deleteBudget);

export default budgetRouter;
