import { Request, Response } from 'express';
import { AppError } from '../helpers/error';
import { prisma } from '../app';

export const createUser = async (req: Request, res: Response) => {
  const { email, name, clerkId } = req.body;

  if (!email || !clerkId) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const user = await prisma.user.create({
      data: {
        email,
        name,
        clerkId,
      },
    });

    res.status(201).json({ message: 'User created successfully', user });
  } catch (error) {
    const errorHandler = new AppError(500, `Failed to create user: ${error.message}`, true);
    res.status(500).json(errorHandler);
  }
};
