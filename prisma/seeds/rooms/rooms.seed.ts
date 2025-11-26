import { PrismaClient } from '@prisma/client';
import { rooms } from './rooms.data';
export default async (prisma: PrismaClient) => {
  for (const room of rooms) {
    const { id, ...restData } = room;
    await prisma.room.upsert({
      where: {
        id,
      },
      update: {
        ...restData,
      },
      create: {
        ...restData,
      },
    });
  }
};
