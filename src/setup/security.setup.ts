import helmet from 'helmet';
import { INestApplication } from '@nestjs/common';
import { useContainer } from 'class-validator';
import { AppModule } from 'src/app.module';
import { ConfigService } from '@nestjs/config';
import { INodeConfig } from '@/helpers/configs/config.interfaces';
import { Environment } from '@/helpers/constants/environments';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Logger } from '@nestjs/common';
import { PrismaService } from '@/services/prisma/prisma.service';

export function securitySetup(app: NestExpressApplication) {
  app.use(helmet());

  app.disable('x-powered-by');

  app.useBodyParser('json', { limit: '100kb' });

  app.enableCors({
    // origin: '*',
    methods: ['POST', 'PUT', 'DELETE', 'GET', 'PATCH'],
  });

  useContainer(app.select(AppModule), {
    fallbackOnErrors: true,
    fallback: true,
  }); // for custom validators like unique

  process.on('SIGTERM', () => {
    new Logger().fatal('SIGTERM signal received. 💥');
    const prisma = app.get(PrismaService);
    // Log information here in DB

    app.getHttpServer().close((err) => {
      prisma.enableShutdownHooks(app);

      // CLosing WebSockets & SSE & Requests that have header connection: keep-live
      app.getHttpServer().closeAllConnections();

      // closeWSConnection();
      // child.kill('SIGTERM');

      process.exit(0);
    });
  });

  process.on('SIGINT', () => {
    new Logger().fatal('SIGINT signal received. 💥');
    const prisma = app.get(PrismaService);
    // Log information here in DB

    app.getHttpServer().close((err) => {
      prisma.enableShutdownHooks(app);

      // CLosing WebSockets & SSE & Requests that have header connection: keep-live
      app.getHttpServer().closeAllConnections();

      // closeWSConnection();
      // child.kill('SIGINT');

      process.exit(0);
    });
  });
}
