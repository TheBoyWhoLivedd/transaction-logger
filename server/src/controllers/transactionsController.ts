import { Request, Response } from 'express';
import { AppError, HttpStatusCode } from '../helpers/error';
import { prisma } from '../app';
import { subDays, differenceInDays, parse } from 'date-fns';
import { Decimal } from '@prisma/client/runtime/library';
import Logger from '../utils/logger';

export const getAllTransactions = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  const page = parseInt(req.query.page as string) || 1;
  const size = parseInt(req.query.size as string) || 10;
  const skip = (page - 1) * size;

  try {
    Logger.info(`Fetching transactions for user: ${userId}`, {
      userId,
      page,
      size,
    });

    const [transactions, totalCount] = await Promise.all([
      prisma.transaction.findMany({
        where: { userId },
        orderBy: { transactionDate: 'desc' },
        skip,
        take: size,
      }),
      prisma.transaction.count({
        where: { userId },
      }),
    ]);

    Logger.debug(`Found ${transactions.length} transactions`, {
      userId,
      totalCount,
    });

    res.json({
      transactions,
      pageInfo: {
        page,
        size,
        totalCount,
        totalPages: Math.ceil(totalCount / size),
      },
    });
  } catch (error) {
    Logger.error('Failed to retrieve transactions', {
      error,
      userId,
      page,
      size,
    });

    throw new AppError(HttpStatusCode.INTERNAL_SERVER, 'Failed to retrieve transactions', true, { userId, page, size });
  }
};

export const getTransactionsByUserId = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  const page = parseInt(req.query.page as string) || 1;
  const size = parseInt(req.query.size as string) || 10;
  const skip = (page - 1) * size;
  try {
    const [transactions, totalCount] = await Promise.all([
      prisma.transaction.findMany({
        where: { userId },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: size,
      }),
      prisma.transaction.count({
        where: { userId },
      }),
    ]);

    res.json({
      transactions,
      pageInfo: {
        page,
        size,
        totalCount,
        totalPages: Math.ceil(totalCount / size),
      },
    });
  } catch (error) {
    console.log('error in getTransactionsByUserId', error);
    const errorHandler = new AppError(500, 'Failed to retrieve transactions', true, { userId, page, size });
    res.status(500).json(errorHandler);
  }
};

export const createTransaction = async (req: Request, res: Response) => {
  console.log('req.body in createTransaction', req.body);
  const { categoryId, amount, description, type, transactionDate } = req.body;
  const userId = req.user?.id || '';

  // Parse the date string and create a UTC date
  const [month, day, year] = transactionDate.split('/');
  const utcDate = new Date(Date.UTC(parseInt(year), parseInt(month) - 1, parseInt(day)));

  // Format the date as ISO string and extract only the date part
  const formattedDate = utcDate.toISOString().split('T')[0] + 'T00:00:00.000Z';

  console.log('formattedDate in createTransaction', formattedDate);

  try {
    const newTransaction = await prisma.transaction.create({
      data: {
        categoryId: categoryId || null,
        amount,
        description,
        type,
        userId,
        transactionDate: formattedDate,
      },
    });
    res.status(201).json({ message: 'Transaction created successfully', transaction: newTransaction });
  } catch (error) {
    console.log('error in createTransaction', error);
    const errorHandler = new AppError(500, `Failed to create transaction ${error.message}`, true, { userId });
    res.status(500).json(errorHandler);
  }
};

export const updateTransaction = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { categoryId, amount, description, type, transactionDate } = req.body;
  const userId = req.user?.id || '';

  // Parse the date string and create a UTC date
  const [month, day, year] = transactionDate.split('/');
  const utcDate = new Date(Date.UTC(parseInt(year), parseInt(month) - 1, parseInt(day)));

  // Format the date as ISO string and extract only the date part
  const formattedDate = utcDate.toISOString().split('T')[0] + 'T00:00:00.000Z';

  console.log('formattedDate in updateTransaction', formattedDate);

  try {
    const updatedTransaction = await prisma.transaction.update({
      where: { id, userId },
      data: {
        categoryId,
        amount,
        description,
        type,
        transactionDate: formattedDate,
      },
    });
    res.status(200).json({ message: `Transaction with ID ${id} updated successfully`, transaction: updatedTransaction });
  } catch (error) {
    console.log('error in updateTransaction', error);
    const errorHandler = new AppError(500, 'Failed to update transaction', true, { userId });
    res.status(500).json(errorHandler);
  }
};

export const deleteTransaction = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.id;
  try {
    await prisma.transaction.delete({
      where: { id, userId },
    });
    res.status(200).json({ message: `Transaction with ID ${id} deleted` });
  } catch (error) {
    const errorHandler = new AppError(500, 'Failed to delete transaction', true, { userId });
    res.status(500).json(errorHandler);
  }
};

// Summary

const calculatePercentageChange = (current: number, previous: number): number => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / Math.abs(previous)) * 100;
};

interface ActiveDay {
  _sum: { amount: Decimal | null };
  transactionDate: Date;
  type: string;
}

interface ResultDay {
  date: string;
  income: number;
  expenses: number;
}

const fillMissingDays = (activeDays: ActiveDay[], startDate: Date, endDate: Date): ResultDay[] => {
  const result: ResultDay[] = [];
  const currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    const currentDateString = currentDate.toISOString().split('T')[0];

    // Filter transactions for the current date
    const dayTransactions = activeDays.filter((day) => day.transactionDate.toISOString().split('T')[0] === currentDateString);

    // Calculate income and expenses for the day
    let income = 0;
    let expenses = 0;

    dayTransactions.forEach((transaction) => {
      if (transaction.type.toLowerCase() === 'income') {
        income += transaction._sum.amount ? Number(transaction._sum.amount) : 0;
      } else if (transaction.type.toLowerCase() === 'expense') {
        expenses += transaction._sum.amount ? Math.abs(Number(transaction._sum.amount)) : 0;
      }
    });

    result.push({
      date: currentDateString,
      income,
      expenses,
    });

    currentDate.setDate(currentDate.getDate() + 1);
  }

  return result;
};

export const getSummary = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  const { from, to } = req.query;

  try {
    const endDate = to ? parse(to as string, 'yyyy-MM-dd', new Date()) : new Date();
    const startDate = from ? parse(from as string, 'yyyy-MM-dd', new Date()) : subDays(endDate, 30);

    const periodLength = differenceInDays(endDate, startDate) + 1;
    const lastPeriodStart = subDays(startDate, periodLength);
    const lastPeriodEnd = subDays(endDate, periodLength);

    const currentIncome = await prisma.transaction.aggregate({
      where: {
        userId,
        transactionDate: { gte: startDate, lte: endDate },
        type: { equals: 'Income', mode: 'insensitive' },
      },
      _sum: { amount: true },
    });

    const currentExpenses = await prisma.transaction.aggregate({
      where: {
        userId,
        transactionDate: { gte: startDate, lte: endDate },
        type: { equals: 'Expense', mode: 'insensitive' },
      },
      _sum: { amount: true },
    });

    const lastIncome = await prisma.transaction.aggregate({
      where: {
        userId,
        transactionDate: { gte: lastPeriodStart, lte: lastPeriodEnd },
        type: { equals: 'Income', mode: 'insensitive' },
      },
      _sum: { amount: true },
    });

    const lastExpenses = await prisma.transaction.aggregate({
      where: {
        userId,
        transactionDate: { gte: lastPeriodStart, lte: lastPeriodEnd },
        type: { equals: 'Expense', mode: 'insensitive' },
      },
      _sum: { amount: true },
    });

    const categories = await prisma.transaction.groupBy({
      by: ['categoryId'],
      where: {
        userId,
        transactionDate: { gte: startDate, lte: endDate },
      },
      _sum: { amount: true },
    });

    const categoryNames = await prisma.category.findMany({
      where: { id: { in: categories.map((c) => c.categoryId).filter((id): id is string => id !== null) } },
      select: { id: true, name: true },
    });

    const categoryMap = Object.fromEntries(categoryNames.map((c) => [c.id, c.name]));

    const categoriesWithNames = categories.map((c) => ({
      name: c.categoryId ? categoryMap[c.categoryId] : 'Uncategorized',
      value: Math.abs(Number(c._sum.amount) || 0),
    }));

    const sortedCategories = categoriesWithNames.sort((a, b) => b.value - a.value);
    const topCategories = sortedCategories.slice(0, 3);
    const otherCategories = sortedCategories.slice(3);
    const otherSum = otherCategories.reduce((sum, current) => sum + current.value, 0);

    const finalCategories = [...topCategories];
    if (otherCategories.length > 0) {
      finalCategories.push({ name: 'Other', value: otherSum });
    }

    const activeDays = await prisma.transaction.groupBy({
      by: ['transactionDate', 'type'],
      where: {
        userId,
        transactionDate: { gte: startDate, lte: endDate },
      },
      _sum: {
        amount: true,
      },
    });

    console.log('activeDays in getSummary', activeDays);

    const days = fillMissingDays(activeDays, startDate, endDate);
    const summary = {
      remainingAmount: Number(currentIncome._sum.amount || 0) - Math.abs(Number(currentExpenses._sum.amount || 0)),
      remainingChange: calculatePercentageChange(
        Number(currentIncome._sum.amount || 0) - Math.abs(Number(currentExpenses._sum.amount || 0)),
        Number(lastIncome._sum.amount || 0) - Math.abs(Number(lastExpenses._sum.amount || 0)),
      ),
      incomeAmount: Number(currentIncome._sum.amount || 0),
      incomeChange: calculatePercentageChange(Number(currentIncome._sum.amount || 0), Number(lastIncome._sum.amount || 0)),
      expensesAmount: Math.abs(Number(currentExpenses._sum.amount || 0)),
      expensesChange: calculatePercentageChange(Math.abs(Number(currentExpenses._sum.amount || 0)), Math.abs(Number(lastExpenses._sum.amount || 0))),
      categories: finalCategories,
      days,
    };

    res.json(summary);
  } catch (error) {
    console.error('Error in getSummary:', error);
    const errorHandler = new AppError(500, 'Failed to retrieve summary', true, { userId });
    res.status(500).json(errorHandler);
  }
};
