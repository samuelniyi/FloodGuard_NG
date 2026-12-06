/*
  Warnings:

  - The primary key for the `FloodReport` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `type` on the `FloodReport` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `FloodReport` table. All the data in the column will be lost.
  - The `id` column on the `FloodReport` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `locationId` column on the `FloodReport` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `Location` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `createdAt` on the `Location` table. All the data in the column will be lost.
  - You are about to drop the column `isHighRisk` on the `Location` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Location` table. All the data in the column will be lost.
  - The `id` column on the `Location` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `User` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `password` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `User` table. All the data in the column will be lost.
  - The `id` column on the `User` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `WatchedLocation` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `WatchedLocation` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Added the required column `latitude` to the `FloodReport` table without a default value. This is not possible if the table is not empty.
  - Added the required column `locationName` to the `FloodReport` table without a default value. This is not possible if the table is not empty.
  - Added the required column `longitude` to the `FloodReport` table without a default value. This is not possible if the table is not empty.
  - Added the required column `reportType` to the `FloodReport` table without a default value. This is not possible if the table is not empty.
  - Added the required column `severity` to the `FloodReport` table without a default value. This is not possible if the table is not empty.
  - Made the column `description` on table `FloodReport` required. This step will fail if there are existing NULL values in that column.
  - Changed the type of `userId` on the `FloodReport` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `city` to the `Location` table without a default value. This is not possible if the table is not empty.
  - Made the column `state` on table `Location` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `passwordHash` to the `User` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `userId` on the `WatchedLocation` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `locationId` on the `WatchedLocation` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- DropForeignKey
ALTER TABLE "FloodReport" DROP CONSTRAINT "FloodReport_locationId_fkey";

-- DropForeignKey
ALTER TABLE "FloodReport" DROP CONSTRAINT "FloodReport_userId_fkey";

-- DropForeignKey
ALTER TABLE "WatchedLocation" DROP CONSTRAINT "WatchedLocation_locationId_fkey";

-- DropForeignKey
ALTER TABLE "WatchedLocation" DROP CONSTRAINT "WatchedLocation_userId_fkey";

-- DropIndex
DROP INDEX "Location_latitude_longitude_key";

-- AlterTable
ALTER TABLE "FloodReport" DROP CONSTRAINT "FloodReport_pkey",
DROP COLUMN "type",
DROP COLUMN "updatedAt",
ADD COLUMN     "city" TEXT NOT NULL DEFAULT 'Lagos',
ADD COLUMN     "latitude" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "locationName" TEXT NOT NULL,
ADD COLUMN     "longitude" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "moderatorNote" TEXT,
ADD COLUMN     "reportType" TEXT NOT NULL,
ADD COLUMN     "severity" TEXT NOT NULL,
ADD COLUMN     "waterDepthCm" INTEGER,
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
ALTER COLUMN "description" SET NOT NULL,
DROP COLUMN "userId",
ADD COLUMN     "userId" INTEGER NOT NULL,
DROP COLUMN "locationId",
ADD COLUMN     "locationId" INTEGER,
ADD CONSTRAINT "FloodReport_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "Location" DROP CONSTRAINT "Location_pkey",
DROP COLUMN "createdAt",
DROP COLUMN "isHighRisk",
DROP COLUMN "updatedAt",
ADD COLUMN     "city" TEXT NOT NULL,
ADD COLUMN     "lastCheckedAt" TIMESTAMP(3),
ADD COLUMN     "lastRiskLevel" TEXT NOT NULL DEFAULT 'Low',
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
ALTER COLUMN "state" SET NOT NULL,
ADD CONSTRAINT "Location_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "User" DROP CONSTRAINT "User_pkey",
DROP COLUMN "password",
DROP COLUMN "updatedAt",
ADD COLUMN     "passwordHash" TEXT NOT NULL,
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
ALTER COLUMN "role" SET DEFAULT 'resident',
ADD CONSTRAINT "User_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "WatchedLocation" DROP CONSTRAINT "WatchedLocation_pkey",
ADD COLUMN     "alertThreshold" TEXT NOT NULL DEFAULT 'Medium',
ADD COLUMN     "lastNotifiedRisk" TEXT,
ADD COLUMN     "nickname" TEXT,
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
DROP COLUMN "userId",
ADD COLUMN     "userId" INTEGER NOT NULL,
DROP COLUMN "locationId",
ADD COLUMN     "locationId" INTEGER NOT NULL,
ADD CONSTRAINT "WatchedLocation_pkey" PRIMARY KEY ("id");

-- CreateTable
CREATE TABLE "Notification" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "locationName" TEXT NOT NULL,
    "newRisk" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "WatchedLocation_userId_locationId_key" ON "WatchedLocation"("userId", "locationId");

-- AddForeignKey
ALTER TABLE "FloodReport" ADD CONSTRAINT "FloodReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FloodReport" ADD CONSTRAINT "FloodReport_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WatchedLocation" ADD CONSTRAINT "WatchedLocation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WatchedLocation" ADD CONSTRAINT "WatchedLocation_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
