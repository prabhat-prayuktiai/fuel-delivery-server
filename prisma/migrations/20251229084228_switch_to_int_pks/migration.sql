/*
  Warnings:

  - The primary key for the `City` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `City` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `CustomerProfile` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `defaultCityId` column on the `CustomerProfile` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `DriverProfile` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `DriverProfile` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `FuelPrice` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `FuelPrice` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `pumpId` column on the `FuelPrice` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `cityId` column on the `FuelPrice` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `Order` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `Order` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `pumpId` column on the `Order` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `assignedDriverId` column on the `Order` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `OrderAssignment` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `OrderAssignment` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `driverId` column on the `OrderAssignment` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `OrderStatusHistory` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `OrderStatusHistory` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `byUserId` column on the `OrderStatusHistory` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `Payment` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `Payment` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `PaymentStatusHistory` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `PaymentStatusHistory` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `Pump` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `Pump` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `PumpAdmin` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `PumpServiceArea` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `User` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `User` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Changed the type of `userId` on the `CustomerProfile` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `userId` on the `DriverProfile` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `pumpId` on the `DriverProfile` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `userId` on the `Order` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `orderId` on the `OrderAssignment` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `pumpId` on the `OrderAssignment` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `orderId` on the `OrderStatusHistory` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `orderRefId` on the `Payment` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `userId` on the `Payment` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `paymentId` on the `PaymentStatusHistory` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `cityId` on the `Pincode` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `cityId` on the `Pump` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `pumpId` on the `PumpAdmin` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `userId` on the `PumpAdmin` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `pumpId` on the `PumpServiceArea` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- DropForeignKey
ALTER TABLE "CustomerProfile" DROP CONSTRAINT "CustomerProfile_userId_fkey";

-- DropForeignKey
ALTER TABLE "DriverProfile" DROP CONSTRAINT "DriverProfile_pumpId_fkey";

-- DropForeignKey
ALTER TABLE "DriverProfile" DROP CONSTRAINT "DriverProfile_userId_fkey";

-- DropForeignKey
ALTER TABLE "FuelPrice" DROP CONSTRAINT "FuelPrice_cityId_fkey";

-- DropForeignKey
ALTER TABLE "FuelPrice" DROP CONSTRAINT "FuelPrice_pumpId_fkey";

-- DropForeignKey
ALTER TABLE "Order" DROP CONSTRAINT "Order_assignedDriverId_fkey";

-- DropForeignKey
ALTER TABLE "Order" DROP CONSTRAINT "Order_pumpId_fkey";

-- DropForeignKey
ALTER TABLE "Order" DROP CONSTRAINT "Order_userId_fkey";

-- DropForeignKey
ALTER TABLE "OrderAssignment" DROP CONSTRAINT "OrderAssignment_driverId_fkey";

-- DropForeignKey
ALTER TABLE "OrderAssignment" DROP CONSTRAINT "OrderAssignment_orderId_fkey";

-- DropForeignKey
ALTER TABLE "OrderAssignment" DROP CONSTRAINT "OrderAssignment_pumpId_fkey";

-- DropForeignKey
ALTER TABLE "OrderStatusHistory" DROP CONSTRAINT "OrderStatusHistory_orderId_fkey";

-- DropForeignKey
ALTER TABLE "Payment" DROP CONSTRAINT "Payment_orderRefId_fkey";

-- DropForeignKey
ALTER TABLE "Payment" DROP CONSTRAINT "Payment_userId_fkey";

-- DropForeignKey
ALTER TABLE "PaymentStatusHistory" DROP CONSTRAINT "PaymentStatusHistory_paymentId_fkey";

-- DropForeignKey
ALTER TABLE "Pincode" DROP CONSTRAINT "Pincode_cityId_fkey";

-- DropForeignKey
ALTER TABLE "Pump" DROP CONSTRAINT "Pump_cityId_fkey";

-- DropForeignKey
ALTER TABLE "PumpAdmin" DROP CONSTRAINT "PumpAdmin_pumpId_fkey";

-- DropForeignKey
ALTER TABLE "PumpAdmin" DROP CONSTRAINT "PumpAdmin_userId_fkey";

-- DropForeignKey
ALTER TABLE "PumpServiceArea" DROP CONSTRAINT "PumpServiceArea_pumpId_fkey";

-- AlterTable
ALTER TABLE "City" DROP CONSTRAINT "City_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
ADD CONSTRAINT "City_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "CustomerProfile" DROP CONSTRAINT "CustomerProfile_pkey",
DROP COLUMN "userId",
ADD COLUMN     "userId" INTEGER NOT NULL,
DROP COLUMN "defaultCityId",
ADD COLUMN     "defaultCityId" INTEGER,
ADD CONSTRAINT "CustomerProfile_pkey" PRIMARY KEY ("userId");

-- AlterTable
ALTER TABLE "DriverProfile" DROP CONSTRAINT "DriverProfile_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
DROP COLUMN "userId",
ADD COLUMN     "userId" INTEGER NOT NULL,
DROP COLUMN "pumpId",
ADD COLUMN     "pumpId" INTEGER NOT NULL,
ADD CONSTRAINT "DriverProfile_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "FuelPrice" DROP CONSTRAINT "FuelPrice_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
DROP COLUMN "pumpId",
ADD COLUMN     "pumpId" INTEGER,
DROP COLUMN "cityId",
ADD COLUMN     "cityId" INTEGER,
ADD CONSTRAINT "FuelPrice_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "Order" DROP CONSTRAINT "Order_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
DROP COLUMN "userId",
ADD COLUMN     "userId" INTEGER NOT NULL,
DROP COLUMN "pumpId",
ADD COLUMN     "pumpId" INTEGER,
DROP COLUMN "assignedDriverId",
ADD COLUMN     "assignedDriverId" INTEGER,
ADD CONSTRAINT "Order_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "OrderAssignment" DROP CONSTRAINT "OrderAssignment_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
DROP COLUMN "orderId",
ADD COLUMN     "orderId" INTEGER NOT NULL,
DROP COLUMN "pumpId",
ADD COLUMN     "pumpId" INTEGER NOT NULL,
DROP COLUMN "driverId",
ADD COLUMN     "driverId" INTEGER,
ADD CONSTRAINT "OrderAssignment_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "OrderStatusHistory" DROP CONSTRAINT "OrderStatusHistory_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
DROP COLUMN "orderId",
ADD COLUMN     "orderId" INTEGER NOT NULL,
DROP COLUMN "byUserId",
ADD COLUMN     "byUserId" INTEGER,
ADD CONSTRAINT "OrderStatusHistory_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "Payment" DROP CONSTRAINT "Payment_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
DROP COLUMN "orderRefId",
ADD COLUMN     "orderRefId" INTEGER NOT NULL,
DROP COLUMN "userId",
ADD COLUMN     "userId" INTEGER NOT NULL,
ADD CONSTRAINT "Payment_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "PaymentStatusHistory" DROP CONSTRAINT "PaymentStatusHistory_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
DROP COLUMN "paymentId",
ADD COLUMN     "paymentId" INTEGER NOT NULL,
ADD CONSTRAINT "PaymentStatusHistory_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "Pincode" DROP COLUMN "cityId",
ADD COLUMN     "cityId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Pump" DROP CONSTRAINT "Pump_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
DROP COLUMN "cityId",
ADD COLUMN     "cityId" INTEGER NOT NULL,
ADD CONSTRAINT "Pump_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "PumpAdmin" DROP CONSTRAINT "PumpAdmin_pkey",
DROP COLUMN "pumpId",
ADD COLUMN     "pumpId" INTEGER NOT NULL,
DROP COLUMN "userId",
ADD COLUMN     "userId" INTEGER NOT NULL,
ADD CONSTRAINT "PumpAdmin_pkey" PRIMARY KEY ("pumpId", "userId");

-- AlterTable
ALTER TABLE "PumpServiceArea" DROP CONSTRAINT "PumpServiceArea_pkey",
DROP COLUMN "pumpId",
ADD COLUMN     "pumpId" INTEGER NOT NULL,
ADD CONSTRAINT "PumpServiceArea_pkey" PRIMARY KEY ("pumpId", "pincode");

-- AlterTable
ALTER TABLE "User" DROP CONSTRAINT "User_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
ADD CONSTRAINT "User_pkey" PRIMARY KEY ("id");

-- CreateIndex
CREATE UNIQUE INDEX "DriverProfile_userId_key" ON "DriverProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_orderRefId_key" ON "Payment"("orderRefId");

-- AddForeignKey
ALTER TABLE "DriverProfile" ADD CONSTRAINT "DriverProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DriverProfile" ADD CONSTRAINT "DriverProfile_pumpId_fkey" FOREIGN KEY ("pumpId") REFERENCES "Pump"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FuelPrice" ADD CONSTRAINT "FuelPrice_pumpId_fkey" FOREIGN KEY ("pumpId") REFERENCES "Pump"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FuelPrice" ADD CONSTRAINT "FuelPrice_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "City"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_pumpId_fkey" FOREIGN KEY ("pumpId") REFERENCES "Pump"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_assignedDriverId_fkey" FOREIGN KEY ("assignedDriverId") REFERENCES "DriverProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_orderRefId_fkey" FOREIGN KEY ("orderRefId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentStatusHistory" ADD CONSTRAINT "PaymentStatusHistory_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderStatusHistory" ADD CONSTRAINT "OrderStatusHistory_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderAssignment" ADD CONSTRAINT "OrderAssignment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderAssignment" ADD CONSTRAINT "OrderAssignment_pumpId_fkey" FOREIGN KEY ("pumpId") REFERENCES "Pump"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderAssignment" ADD CONSTRAINT "OrderAssignment_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "DriverProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pincode" ADD CONSTRAINT "Pincode_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "City"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pump" ADD CONSTRAINT "Pump_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "City"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PumpAdmin" ADD CONSTRAINT "PumpAdmin_pumpId_fkey" FOREIGN KEY ("pumpId") REFERENCES "Pump"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PumpAdmin" ADD CONSTRAINT "PumpAdmin_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PumpServiceArea" ADD CONSTRAINT "PumpServiceArea_pumpId_fkey" FOREIGN KEY ("pumpId") REFERENCES "Pump"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerProfile" ADD CONSTRAINT "CustomerProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
