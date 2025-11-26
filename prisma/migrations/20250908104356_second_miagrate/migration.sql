/*
  Warnings:

  - You are about to drop the column `roomId` on the `ChatMessage` table. All the data in the column will be lost.
  - You are about to drop the `_RoomToUser` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `userRoomId` to the `ChatMessage` table without a default value. This is not possible if the table is not empty.
  - Added the required column `phoneNumber` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."ChatMessage" DROP CONSTRAINT "ChatMessage_roomId_fkey";

-- DropForeignKey
ALTER TABLE "public"."_RoomToUser" DROP CONSTRAINT "_RoomToUser_A_fkey";

-- DropForeignKey
ALTER TABLE "public"."_RoomToUser" DROP CONSTRAINT "_RoomToUser_B_fkey";

-- AlterTable
ALTER TABLE "public"."ChatMessage" DROP COLUMN "roomId",
ADD COLUMN     "userRoomId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."Room" ADD COLUMN     "groupName" TEXT;

-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN     "phoneNumber" TEXT NOT NULL;

-- DropTable
DROP TABLE "public"."_RoomToUser";

-- CreateTable
CREATE TABLE "public"."Contact" (
    "creatorUserId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "name" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "public"."UserRoom" (
    "roomId_userId" TEXT NOT NULL,
    "roomId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "UserRoom_pkey" PRIMARY KEY ("roomId_userId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Contact_creatorUserId_userId_key" ON "public"."Contact"("creatorUserId", "userId");

-- AddForeignKey
ALTER TABLE "public"."Contact" ADD CONSTRAINT "Contact_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserRoom" ADD CONSTRAINT "UserRoom_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "public"."Room"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserRoom" ADD CONSTRAINT "UserRoom_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ChatMessage" ADD CONSTRAINT "ChatMessage_userRoomId_fkey" FOREIGN KEY ("userRoomId") REFERENCES "public"."UserRoom"("roomId_userId") ON DELETE RESTRICT ON UPDATE CASCADE;
