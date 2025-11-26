import { PrismaClient } from '@prisma/client';
import { contacts } from './contacts.data';
export default async (prisma: PrismaClient) => {
  for (const contact of contacts) {
    const { id, ...restData } = contact;
    await prisma.contact.upsert({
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
