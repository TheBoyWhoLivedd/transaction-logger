import { PrismaClient } from '@prisma/client';
import { format } from 'date-fns';

const prisma = new PrismaClient();

async function migrateDates() {
  // Migrate Transaction Dates
  const transactions = await prisma.transaction.findMany();
  for (const transaction of transactions) {
    const formattedDate = format(transaction.transactionDate, 'dd/MM/yyyy');
    await prisma.transaction.update({
      where: { id: transaction.id },
      data: { transactionDateStr: formattedDate },
    });
  }

  // Migrate Budget Dates
  const budgets = await prisma.budget.findMany();
  for (const budget of budgets) {
    const formattedDate = format(budget.startDate, 'dd/MM/yyyy');
    await prisma.budget.update({
      where: { id: budget.id },
      data: { startDateStr: formattedDate },
    });
  }
}

migrateDates()
  .then(() => {
    console.log('Data migration completed.');
  })
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
