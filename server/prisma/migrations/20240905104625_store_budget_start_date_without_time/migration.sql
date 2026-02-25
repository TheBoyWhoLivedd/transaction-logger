/*
  Warnings:

  - Changed the type of `startDate` on the `Budget` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "Budget" DROP COLUMN "startDate",
ADD COLUMN     "startDate" DATE NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Budget_userId_name_startDate_period_key" ON "Budget"("userId", "name", "startDate", "period");
