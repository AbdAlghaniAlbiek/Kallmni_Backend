import { PrismaService } from '@/services/prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import { User } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async changeConnectedState(isConnected: boolean, user: User) {
    await this.prisma.user.update({
      where: { id: user.id },
      data: { isConnected: isConnected },
    });
  }
}
