/*
  Warnings:

  - You are about to drop the column `height` on the `MediaFile` table. All the data in the column will be lost.
  - You are about to drop the column `width` on the `MediaFile` table. All the data in the column will be lost.
  - You are about to drop the column `profileId` on the `User` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[phoneNumber]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `userId` to the `MediaFile` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."UserRoom" DROP CONSTRAINT "UserRoom_roomId_fkey";

-- AlterTable
ALTER TABLE "public"."ChatMessage" ALTER COLUMN "message" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."Contact" ADD COLUMN     "id" SERIAL NOT NULL,
ADD CONSTRAINT "Contact_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "public"."MediaFile" DROP COLUMN "height",
DROP COLUMN "width",
ADD COLUMN     "userId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "public"."Room" ADD COLUMN     "groupAdmins" INTEGER[],
ADD COLUMN     "isDeleted" BOOLEAN DEFAULT false,
ADD COLUMN     "ownerGroupUserId" INTEGER;

-- AlterTable
ALTER TABLE "public"."User" DROP COLUMN "profileId",
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "keepMeSignedIn" BOOLEAN DEFAULT false,
ADD COLUMN     "profileImageId" INTEGER,
ALTER COLUMN "email" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."UserRoom" ALTER COLUMN "roomId" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "User_phoneNumber_key" ON "public"."User"("phoneNumber");

-- AddForeignKey
ALTER TABLE "public"."Room" ADD CONSTRAINT "Room_ownerGroupUserId_fkey" FOREIGN KEY ("ownerGroupUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserRoom" ADD CONSTRAINT "UserRoom_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "public"."Room"("id") ON DELETE SET NULL ON UPDATE CASCADE;
