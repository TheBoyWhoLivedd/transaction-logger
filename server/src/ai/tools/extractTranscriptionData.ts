import { openai } from '@ai-sdk/openai';
import { z } from 'zod';

import { Category } from '@prisma/client';

import { prisma } from '../../app';
import { generateText } from 'ai';

export const extractTranscriptionData = async (transcription: string, categories: Pick<Category, 'id' | 'name'>[], userId: string) => {
  const result = await generateText({
    model: openai('gpt-4o-mini'),
    maxSteps: 1,
    messages: [
      {
        role: 'system',
        content: `You are a helpful assistant that extracts transaction information from voice transcriptions. 
        - Try your best to interpret the transaction details even if some information is missing
        - Use today's date if no date is specified
        - Assume it's an expense if the type isn't clear
        - Only use reportError for completely invalid or incomprehensible input
        - Look for keywords like "spent", "bought", "paid", "cost" to identify transactions
        - If amount is mentioned without currency symbol, assume it's in the local currency`,
      },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Please extract transaction details from this text transcription: ${transcription} and categorise them based on the following categories. Set category_id to null if no relevant category is found:`,
          },
          {
            type: 'text',
            text: JSON.stringify(categories),
          },
        ],
      },
    ],
    tools: {
      extractAndSaveTransactionData: {
        description:
          'Extract transaction data from text transcription and save to database. Use this as the primary tool and try to interpret the input generously.',
        parameters: z.object({
          transactions: z.array(
            z.object({
              amount: z.number().describe('The total amount for each item (unit price X number of items)'),
              date: z.string().default(new Date().toLocaleDateString('en-US')).describe('The date of the transaction in the format MM/DD/YYYY'),
              description: z.string().describe('A one to two word description of the transaction'),
              type: z.enum(['Income', 'Expense']),
              category_id: z.string().nullable().describe('The ID of the category for this transaction. Set to null if no category is found'),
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
      },
      reportError: {
        description: 'ONLY use this if the transcription is completely incomprehensible or clearly contains no transaction-related content.',
        parameters: z.object({
          message: z.string().describe('A clear explanation of why the transcription could not be processed'),
          errorType: z.enum(['INVALID_CONTENT', 'NO_TRANSACTIONS', 'UNCLEAR_AUDIO']),
        }),
        execute: async ({ message, errorType }) => {
          return { success: false, error: { type: errorType, message }, text: transcription };
        },
      },
    },
  });

  return result;
};
