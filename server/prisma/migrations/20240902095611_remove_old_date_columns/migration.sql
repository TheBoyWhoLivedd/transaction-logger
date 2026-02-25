/*
  Warnings:

  - You are about to drop the column `startDateStr` on the `Budget` table. All the data in the column will be lost.
  - You are about to drop the column `transactionDateStr` on the `Transaction` table. All the data in the column will be lost.
  - Changed the type of `startDate` on the `Budget` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `transactionDate` on the `Transaction` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "Budget" DROP COLUMN "startDateStr",
DROP COLUMN "startDate",
ADD COLUMN     "startDate" VARCHAR(10) NOT NULL;

-- AlterTable
ALTER TABLE "Transaction" DROP COLUMN "transactionDateStr",
DROP COLUMN "transactionDate",
ADD COLUMN     "transactionDate" VARCHAR(10) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Budget_userId_name_startDate_period_key" ON "Budget"("userId", "name", "startDate", "period");
