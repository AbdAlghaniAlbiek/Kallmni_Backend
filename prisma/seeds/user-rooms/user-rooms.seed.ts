import { PrismaClient } from '@prisma/client';
import { userRooms } from './user-rooms.data';
export default async (prisma: PrismaClient) => {
  for (const userRoom of userRooms) {
    const { roomId_userId, ...restData } = userRoom;
    await prisma.userRoom.upsert({
      where: {
        roomId_userId,
      },
      update: {
        ...restData,
      },
      create: {
        roomId_userId,
        ...restData,
      },
    });
  }
};
