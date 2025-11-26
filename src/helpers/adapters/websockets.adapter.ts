import { INestApplicationContext, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { Server, ServerOptions } from 'socket.io';
import { INodeConfig } from '../configs/config.interfaces';

export class SocketIOAdapter extends IoAdapter {
  constructor(
    private app: INestApplicationContext,
    private configService: ConfigService<INodeConfig>,
  ) {
    super(app);
  }

  createIOServer(port: number, options?: ServerOptions) {
    const clientPort = parseInt(this.configService.get('APP_PORT') as string);

    const cors = {
      origin: [
        `http://localhost:3000`,
        new RegExp(`/^http:\/\/192\.168\.1\.([1-9]|[1-9]\d):3000$/`),
      ],
      methods: ['GET', 'POST'],
    };

    const optionsWithCORS: ServerOptions = {
      ...options,
      cors,
    } as any;

    return super.createIOServer(port, optionsWithCORS);
  }
}
