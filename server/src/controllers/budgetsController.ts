/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { Request, Response } from 'express';
import { AppError } from '../helpers/error';
import { prisma } from '../app';
import { BudgetPeriod, Prisma } from '@prisma/client';
// import { format } from 'date-fns';

// Define the type for budgets
type BudgetWithCategories = Prisma.BudgetGetPayload<{
  include: {
    categories: {
      include: {
        category: true;
      };
    };
  };
}>;

// Function to calculate the start and end dates based on the budget period
const calculateStartAndEndDate = (
  originalStartDate: Date,
  period: BudgetPeriod,
  isRecurring: boolean,
  duration: number | null,
  now: Date,
): { startDate: Date; endDate: Date } => {
  const startDate = new Date(originalStartDate);
  let endDate: Date;

  const setToCurrentPeriod = (date: Date) => {
    const currentYear = now.getUTCFullYear();
    const currentMonth = now.getUTCMonth();
    const originalDay = originalStartDate.getUTCDate();

    date.setUTCFullYear(currentYear, currentMonth, 1);

    if (now.getUTCDate() < originalDay) {
      date.setUTCMonth(date.getUTCMonth() - 1);
    }

    date.setUTCDate(originalDay);

    if (date.getUTCMonth() !== (currentMonth + 11) % 12 && date.getUTCMonth() !== currentMonth) {
      date.setUTCMonth(date.getUTCMonth(), 0);
    }

    date.setUTCHours(0, 0, 0, 0);
  };

  switch (period) {
    case 'DAILY':
      startDate.setUTCFullYear(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
      startDate.setUTCHours(0, 0, 0, 0);
      endDate = new Date(startDate);
      endDate.setUTCDate(startDate.getUTCDate() + 1);
      break;
    case 'WEEKLY':
      // console.log('originalStartDate in weekly', originalStartDate);
      const weeksSinceStart = Math.floor((now.getTime() - originalStartDate.getTime()) / (7 * 24 * 60 * 60 * 1000));
      startDate.setUTCDate(originalStartDate.getUTCDate() + weeksSinceStart * 7);
      startDate.setUTCHours(0, 0, 0, 0);

      if (startDate > now) {
        startDate.setUTCDate(startDate.getUTCDate() - 7);
      }

      endDate = new Date(startDate);
      endDate.setUTCDate(startDate.getUTCDate() + 7);
      break;
    case 'MONTHLY':
      setToCurrentPeriod(startDate);
      endDate = new Date(startDate);
      endDate.setUTCMonth(endDate.getUTCMonth() + 1);
      if (endDate.getUTCDate() !== startDate.getUTCDate()) {
        endDate.setUTCDate(0);
      }
      break;
    case 'QUARTERLY':
      setToCurrentPeriod(startDate);
      const currentQuarter = Math.floor(startDate.getUTCMonth() / 3);
      startDate.setUTCMonth(currentQuarter * 3);
      endDate = new Date(startDate);
      endDate.setUTCMonth(startDate.getUTCMonth() + 3);
      if (endDate.getUTCDate() !== startDate.getUTCDate()) {
        endDate.setUTCDate(0);
      }
      break;
    case 'YEARLY':
      const currentYear = now.getUTCFullYear();
      startDate.setUTCFullYear(currentYear, originalStartDate.getUTCMonth(), originalStartDate.getUTCDate());
      startDate.setUTCHours(0, 0, 0, 0);

      if (startDate > now) {
        startDate.setUTCFullYear(currentYear - 1);
      }

      endDate = new Date(startDate);
      endDate.setUTCFullYear(startDate.getUTCFullYear() + 1);
      // console.log('end date yearly', endDate);
      // console.log('start date yearly', startDate);
      break;
    case 'CUSTOM':
      console.log('originalStartDate', originalStartDate);
      if (isRecurring) {
        const periodsElapsed = Math.floor((now.getTime() - originalStartDate.getTime()) / (duration! * 86400000));
        startDate.setUTCDate(startDate.getUTCDate() + periodsElapsed * duration!);
        endDate = new Date(startDate);
        endDate.setUTCDate(startDate.getUTCDate() + duration!);
      } else {
        endDate = new Date(originalStartDate);
        endDate.setUTCDate(originalStartDate.getUTCDate() + duration!);
      }
      // console.log(`custom startDate`, startDate);
      // console.log(`custom endDate`, endDate);
      break;
    default:
      throw new Error('Unknown budget period');
  }

  return { startDate, endDate };
};

const calculateBudgetsWithSpentAmount = async (budgets: BudgetWithCategories[], userId: string) => {
  return Promise.all(
    budgets.map(async (budget) => {
      // console.log(`budget.startDate for ${budget.name}`, new Date(budget.startDate));

      const { startDate, endDate } = calculateStartAndEndDate(
        new Date(budget.startDate),
        budget.period,
        budget.isRecurring || false,
        budget.duration,
        new Date(),
      );

      // console.log(`calculated startDate for ${budget.name}`, startDate);
      // console.log(`calculated endDate for ${budget.name}`, endDate);

      const spentAmount = await prisma.transaction.aggregate({
        _sum: {
          amount: true,
        },
        where: {
          userId,
          transactionDate: {
            gte: startDate,
            lte: endDate,
          },
          type: {
            equals: 'Expense',
            mode: 'insensitive',
          },
          categoryId: {
            in: budget.categories.map((cat) => cat.category.id),
          },
        },
      });

      return {
        ...budget,
        spentAmount: spentAmount._sum.amount || 0,
        currentPeriod: {
          startDate,
          endDate,
        },
      };
    }),
  );
};

export const getBudgetsByUserId = async (req: Request, res: Response) => {
  const userId = req.user?.id || '';
  try {
    const budgets = await prisma.budget.findMany({
      where: { userId },
      include: {
        categories: {
          include: {
            category: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const budgetsWithSpentAmount = await calculateBudgetsWithSpentAmount(budgets, userId);

    res.json(budgetsWithSpentAmount);
  } catch (error) {
    console.log('error', error);
    const errorHandler = new AppError(500, 'Failed to retrieve budgets', true);
    res.status(500).json(errorHandler);
  }
};

export const getAllBudgets = async (req: Request, res: Response) => {
  const userId = req.user?.id || '';
  try {
    const budgets = await prisma.budget.findMany({
      where: { userId },
      include: {
        categories: {
          include: {
            category: true,
          },
        },
      },
      orderBy: {
        startDate: 'desc',
      },
    });

    const budgetsWithSpentAmount = await calculateBudgetsWithSpentAmount(budgets, userId);

    res.json(budgetsWithSpentAmount);
  } catch (error) {
    const errorHandler = new AppError(500, 'Failed to retrieve budgets', true);
    res.status(500).json(errorHandler);
  }
};

export const createBudget = async (req: Request, res: Response) => {
  const { name, amount, startDate, period, duration, isRecurring, categories } = req.body;
  // console.log('categories in createBudget', categories);
  const userId = req.user?.id || '';
  // Parse the date string and create a UTC date
  const [month, day, year] = startDate.split('/');
  const utcDate = new Date(Date.UTC(parseInt(year), parseInt(month) - 1, parseInt(day)));

  // Format the date as ISO string and extract only the date part
  const formattedDate = utcDate.toISOString().split('T')[0] + 'T00:00:00.000Z';

  try {
    const newBudget = await prisma.budget.create({
      data: {
        name,
        amount,
        startDate: formattedDate,
        period: period as BudgetPeriod,
        duration: period === BudgetPeriod.CUSTOM ? duration : undefined,
        isRecurring: period === BudgetPeriod.CUSTOM ? isRecurring : undefined,
        userId,
        categories: {
          create: categories.map((categoryId: string) => ({
            category: { connect: { id: categoryId } },
          })),
        },
      },
      include: {
        categories: {
          include: {
            category: true,
          },
        },
      },
    });
    res.status(201).json({ message: 'Budget created successfully', budget: newBudget });
  } catch (error) {
    const errorHandler = new AppError(500, `Failed to create budget: ${error.message}`, true);
    res.status(500).json(errorHandler);
  }
};

export const getBudgetDetails = async (req: Request, res: Response) => {
  console.log('getBudgetDetails');
  const userId = req.user?.id;
  const { id: budgetId, from: startDate, to: endDate } = req.query;

  try {
    const budget = await prisma.budget.findUnique({
      where: { id: budgetId as string, userId },
      include: {
        categories: {
          include: {
            category: true,
          },
        },
      },
    });

    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    console.log('budget', budget.name);

    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        transactionDate: {
          gte: new Date(startDate as string),
          lte: new Date(endDate as string),
        },
        categoryId: {
          in: budget.categories.map((cat) => cat.category.id),
        },
        type: {
          equals: 'Expense',
          mode: 'insensitive',
        },
      },
      include: {
        category: true,
      },
      orderBy: {
        transactionDate: 'desc',
      },
    });

    const spentAmount = transactions.reduce((sum, transaction) => sum + transaction.amount.toNumber(), 0);

    res.json({
      transactions,
      spentAmount,
    });
  } catch (error) {
    console.error('Error fetching budget details:', error);
    const errorHandler = new AppError(500, 'Failed to retrieve budget details', true);
    res.status(500).json(errorHandler);
  }
};

export const updateBudget = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, amount, startDate, period, duration, isRecurring, categories } = req.body;
  const userId = req.user?.id || '';
  // Parse the date string and create a UTC date
  const [month, day, year] = startDate.split('/');
  const utcDate = new Date(Date.UTC(parseInt(year), parseInt(month) - 1, parseInt(day)));

  // Format the date as ISO string and extract only the date part
  const formattedDate = utcDate.toISOString().split('T')[0] + 'T00:00:00.000Z';

  try {
    const updatedBudget = await prisma.budget.update({
      where: { id, userId },
      data: {
        name,
        amount,
        startDate: formattedDate,
        period: period as BudgetPeriod,
        duration: period === BudgetPeriod.CUSTOM ? duration : undefined,
        isRecurring: period === BudgetPeriod.CUSTOM ? isRecurring : undefined,
        categories: {
          deleteMany: {},
          create: categories.map((categoryId: string) => ({
            category: { connect: { id: categoryId } },
          })),
        },
      },
      include: {
        categories: {
          include: {
            category: true,
          },
        },
      },
    });
    res.status(200).json({ message: `Budget with ID ${id} updated successfully`, budget: updatedBudget });
  } catch (error) {
    const errorHandler = new AppError(500, 'Failed to update budget', true);
    res.status(500).json(errorHandler);
  }
};

export const deleteBudget = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.id;
  try {
    await prisma.budget.delete({
      where: { id, userId },
    });
    res.status(200).json({ message: `Budget with ID ${id} deleted` });
  } catch (error) {
    const errorHandler = new AppError(500, 'Failed to delete budget', true);
    res.status(500).json(errorHandler);
  }
};
