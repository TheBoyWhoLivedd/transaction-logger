import { openai } from '@ai-sdk/openai';
import { z } from 'zod';
import { ImagePart, generateText, tool } from 'ai';
import { Category } from '@prisma/client';
import fs from 'fs';
import { prisma } from '../../app';

export const extractReceiptData = async (imageUrls: string[], categories: Pick<Category, 'id' | 'name'>[], userId: string) => {
  // console.log('categories passed to extractReceiptData', categories);
  const imagesContent: ImagePart[] = imageUrls.map((imageUrl) => ({
    type: 'image',
    detail: 'low',
    image: fs.readFileSync(imageUrl),
  }));

  const result = await generateText({
    model: openai('gpt-4o-mini'),
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: 'Please extract transaction details from these receipts and categorize them based on the following categories:',
          },
          {
            type: 'text',
            text: JSON.stringify(categories),
          },
          ...imagesContent,
        ],
      },
    ],
    tools: {
      extractAndSaveTransactionsData: tool({
        description: 'Extract transaction data from receipt images, categorize them, and save to the database',
        parameters: z.object({
          transactions: z.array(
            z.object({
              amount: z.number(),
              date: z.string().describe('The date of the transaction in the format MM/DD/YYYY'),
              description: z.string().describe('A one to two word description of the transaction'),
              type: z.enum(['Income', 'Expense']),
              category_id: z.string().nullable().describe('The ID of the category for this transaction, can be null'),
            }),
          ),
        }),
        execute: async ({ transactions }) => {
          console.log('transactions from AI', transactions);
          const savedTransactions = [];
          for (const transaction of transactions) {
            const { amount, date, description, type, category_id } = transaction;
            // Parse the date string and create a UTC date
            const [month, day, year] = date.split('/');
            const utcDate = new Date(Date.UTC(parseInt(year), parseInt(month) - 1, parseInt(day)));

            // Format the date as ISO string and extract only the date part
            const formattedDate = utcDate.toISOString().split('T')[0] + 'T00:00:00.000Z';

            const newTransaction = await prisma.transaction.create({
              data: {
                categoryId: category_id,
                amount,
                transactionDate: formattedDate,
                description,
                type,
                userId,
              },
            });
            savedTransactions.push(newTransaction);
          }
          return savedTransactions;
        },
      }),
      reportError: tool({
        description: 'Report an error when the images are not valid receipts or do not contain transaction data',
        parameters: z.object({
          message: z.string().describe('A clear explanation of why the image could not be processed'),
          errorType: z.enum(['INVALID_CONTENT', 'NO_TRANSACTIONS', 'UNREADABLE_IMAGE']),
        }),
        execute: async ({ message, errorType }) => {
          console.log('error from AI', { message, errorType });
          return { success: false, error: { type: errorType, message } };
        },
      }),
    },
  });

  return result;
};
