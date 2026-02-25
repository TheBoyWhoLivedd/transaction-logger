import { Request, Response } from 'express';
import { prisma } from '../app';

// Helper function to get or create "Uncategorised" category for a specific user
// export async function getOrCreateUncategorisedCategory(userId: string) {
//   console.log('User ID in getOrCreateUncategorisedCategory', userId);

//   let uncategorisedCategory = await prisma.category.findFirst({
//     where: { name: 'Uncategorised', userId: userId },
//   });

//   if (!uncategorisedCategory) {
//     uncategorisedCategory = await prisma.category.create({
//       data: {
//         name: 'Uncategorised',
//         description: 'Default category for uncategorised transactions',
//         userId: userId,
//       },
//     });
//   }

//   return uncategorisedCategory;
// }

export const getAllCategories = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  try {
    const categories = await prisma.category.findMany({
      where: { userId },
    });
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

export const getCategoriesByUserId = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  try {
    const categories = await prisma.category.findMany({
      where: { userId },
    });
    res.status(200).json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

export const createCategory = async (req: Request, res: Response) => {
  console.log('req.body in createCategory', req.body);
  const { name, description } = req.body;
  const userId = req.user?.id || '';
  try {
    const newCategory = await prisma.category.create({
      data: {
        name,
        description,
        userId,
      },
    });
    res.status(201).json(newCategory);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create category' });
  }
};

export const updateCategory = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, description } = req.body;
  const userId = req.user?.id || '';
  try {
    const updatedCategory = await prisma.category.update({
      where: { id, userId },
      data: {
        name,
        description,
      },
    });
    res.status(200).json(updatedCategory);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update category' });
  }
};

export const deleteCategory = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.id;
  try {
    // // Get or create the "Uncategorised" category for this user
    // const uncategorisedCategory = await getOrCreateUncategorisedCategory(userId);

    // // Reassign transactions to the "Uncategorised" category first
    // await prisma.transactions.updateMany({
    //   where: { category_id: id, userId },
    //   data: { category_id: uncategorisedCategory.id },
    // });

    // Now delete the category
    const deletedCategory = await prisma.category.delete({
      where: { id, userId },
    });

    res.status(200).json({
      success: true,
      message: 'Category deleted successfully',
      data: deletedCategory,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete category',
      error: error.message,
    });
  }
};
