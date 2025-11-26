import { IsPublicAPI } from '@/helpers/guard/meta/public.meta';
import { PrismaService } from '@/services/prisma/prisma.service';
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { Observable, retry } from 'rxjs';
import { Socket } from 'socket.io';

@Injectable()
export class ChatAuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const client = context.switchToWs().getClient<Socket>();
    const token = client.handshake.headers.authorization;

    if (!token) {
      throw new UnauthorizedException(`You're unauthenticated`);
    }

    const accessToken = token.split(' ')[1];

    if (!accessToken) {
      throw new UnauthorizedException(`You're unauthenticated`);
    }

    const verifiedToken = await this.jwtService.verifyAsync(accessToken);
    if (!verifiedToken) {
      throw new BadRequestException(`You're unauthenticated`);
    }

    //TODO:
    // Adding Refresh token capabilities

    const user = await this.prisma.user.findFirst({
      where: { id: verifiedToken.id },
    });
    client['user'] = user;

    return true;
  }
}
