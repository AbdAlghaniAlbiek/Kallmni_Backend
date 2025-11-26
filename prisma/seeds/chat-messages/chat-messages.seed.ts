import { PrismaClient } from '@prisma/client';
import { chatMessages } from './chat-messages.data';
export default async (prisma: PrismaClient) => {
  for (const chatMessage of chatMessages) {
    const { id, ...restData } = chatMessage;
    await prisma.chatMessage.upsert({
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
