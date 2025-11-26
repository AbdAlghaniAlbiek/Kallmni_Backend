// prisma/seed.ts

import { PrismaClient } from '@prisma/client';
import usersSeed from './users/users.seed';
import contactsSeed from './contacts/contacts.seed';
import roomsSeed from './rooms/rooms.seed';
import userRoomsSeed from './user-rooms/user-rooms.seed';
import chatMessagesSeed from './chat-messages/chat-messages.seed';

// initialize Prisma Client
const prisma = new PrismaClient();

async function main() {
  await usersSeed(prisma);
  await contactsSeed(prisma);
  await roomsSeed(prisma);
  await userRoomsSeed(prisma);
  await chatMessagesSeed(prisma);
}

// execute the main function
main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    // close Prisma Client at the end
    await prisma.$disconnect();
  });
