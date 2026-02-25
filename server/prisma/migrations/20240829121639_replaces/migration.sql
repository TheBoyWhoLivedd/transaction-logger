/*
  Warnings:

  - You are about to drop the column `endDate` on the `Budget` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `Budget` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[userId,name,startDate,period]` on the table `Budget` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "BudgetPeriod" AS ENUM ('DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY', 'CUSTOM');

-- DropIndex
DROP INDEX "Budget_userId_name_startDate_key";

-- AlterTable
ALTER TABLE "Budget" DROP COLUMN "endDate",
DROP COLUMN "isActive",
ADD COLUMN     "duration" INTEGER,
ADD COLUMN     "isRecurring" BOOLEAN,
ADD COLUMN     "period" "BudgetPeriod" NOT NULL DEFAULT 'MONTHLY';

-- CreateIndex
CREATE UNIQUE INDEX "Budget_userId_name_startDate_period_key" ON "Budget"("userId", "name", "startDate", "period");
