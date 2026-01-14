/*
  Warnings:

  - You are about to drop the column `deliveryCharge` on the `FuelPrice` table. All the data in the column will be lost.
  - You are about to drop the column `pumpId` on the `FuelPrice` table. All the data in the column will be lost.
  - You are about to drop the column `tax` on the `FuelPrice` table. All the data in the column will be lost.
  - You are about to drop the column `otpCode` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `otpExpiresAt` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `passwordChangedAt` on the `User` table. All the data in the column will be lost.
  - Made the column `cityId` on table `FuelPrice` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "FuelPrice" DROP CONSTRAINT "FuelPrice_cityId_fkey";

-- DropForeignKey
ALTER TABLE "FuelPrice" DROP CONSTRAINT "FuelPrice_pumpId_fkey";

-- AlterTable
ALTER TABLE "FuelPrice" DROP COLUMN "deliveryCharge",
DROP COLUMN "pumpId",
DROP COLUMN "tax",
ALTER COLUMN "cityId" SET NOT NULL;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "otpCode",
DROP COLUMN "otpExpiresAt",
DROP COLUMN "passwordChangedAt";

-- AddForeignKey
ALTER TABLE "FuelPrice" ADD CONSTRAINT "FuelPrice_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "City"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
