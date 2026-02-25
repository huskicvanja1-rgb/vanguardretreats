-- CreateEnum
CREATE TYPE "Category" AS ENUM ('PERFORMANCE', 'LONGEVITY', 'BIOHACKING', 'EXECUTIVE_RESET');

-- CreateEnum
CREATE TYPE "Region" AS ENUM ('EUROPE', 'USA', 'BALI', 'THAILAND', 'DUBAI', 'OTHER');

-- CreateEnum
CREATE TYPE "Currency" AS ENUM ('EUR', 'USD', 'GBP');

-- CreateEnum
CREATE TYPE "PriceUnit" AS ENUM ('WEEK', 'PROGRAM', 'NIGHT');

-- CreateEnum
CREATE TYPE "PrivacyType" AS ENUM ('PRIVATE', 'GROUP', 'BOTH');

-- CreateEnum
CREATE TYPE "LeadType" AS ENUM ('AVAILABILITY', 'PRIVATE_MATCH');

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'USER');

-- CreateTable
CREATE TABLE "Retreat" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "shortDescription" TEXT NOT NULL,
    "longDescription" TEXT NOT NULL,
    "categories" "Category"[],
    "region" "Region" NOT NULL,
    "country" TEXT NOT NULL,
    "city" TEXT,
    "priceFrom" INTEGER NOT NULL,
    "currency" "Currency" NOT NULL,
    "priceUnit" "PriceUnit" NOT NULL,
    "durationMinDays" INTEGER NOT NULL,
    "durationMaxDays" INTEGER NOT NULL,
    "privacyType" "PrivacyType" NOT NULL,
    "accommodationType" TEXT NOT NULL,
    "languages" TEXT[],
    "highlights" TEXT[],
    "facilities" TEXT[],
    "includes" TEXT[],
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "partnerName" TEXT,
    "partnerEmail" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Retreat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RetreatImage" (
    "id" TEXT NOT NULL,
    "retreatId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "RetreatImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lead" (
    "id" TEXT NOT NULL,
    "type" "LeadType" NOT NULL,
    "retreatId" TEXT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "startDateFrom" TIMESTAMP(3),
    "startDateTo" TIMESTAMP(3),
    "budgetFrom" INTEGER,
    "budgetTo" INTEGER,
    "notes" TEXT,
    "consent" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Lead_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Guide" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Guide_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Retreat_slug_key" ON "Retreat"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Guide_slug_key" ON "Guide"("slug");

-- AddForeignKey
ALTER TABLE "RetreatImage" ADD CONSTRAINT "RetreatImage_retreatId_fkey" FOREIGN KEY ("retreatId") REFERENCES "Retreat"("id") ON DELETE CASCADE ON UPDATE CASCADE;
