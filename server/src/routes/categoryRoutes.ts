import express from 'express';
import { getAllCategories, getCategoriesByUserId, createCategory, updateCategory, deleteCategory } from '../controllers/categoriesController';
import { attachUserId } from '../middlewares/attachUserId';
import { ClerkExpressRequireAuth } from '@clerk/clerk-sdk-node';
const categoryRouter = express.Router();

categoryRouter.get('/', ClerkExpressRequireAuth(), getAllCategories);
categoryRouter.get('/:id', ClerkExpressRequireAuth(), attachUserId, getCategoriesByUserId);
categoryRouter.post('/', ClerkExpressRequireAuth(), attachUserId, createCategory);
categoryRouter.put('/:id', ClerkExpressRequireAuth(), attachUserId, updateCategory);
categoryRouter.delete('/:id', ClerkExpressRequireAuth(), attachUserId, deleteCategory);

export default categoryRouter;
