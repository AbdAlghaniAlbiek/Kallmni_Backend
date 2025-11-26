import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { globalSetup } from './setup/globals.setup';
import { SwaggerSetup } from './setup/swagger/swagger.setup';
import { securitySetup } from './setup/security.setup';
import { ConfigService } from '@nestjs/config';
import { INodeConfig } from './helpers/configs/config.interfaces';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: ['error', 'log', 'warn', 'debug', 'fatal', 'verbose'],
  });

  /**
   *  Global setup:
   *  Global-Prefix
   *  Global-Pipes (ValidationPipe, i18nValidationPipe)
   *  Global-Filter
   *  Versioning
   */
  globalSetup(app);

  /**
   *  Swagger setup:
   *  Central & Seller & Customer swagger configuration
   */
  SwaggerSetup(app);

  /**
   *  Setup security
   *  Helmet & CSRF & CORS
   */
  securitySetup(app);

  const appPort = app.get(ConfigService<INodeConfig>).get('APP_PORT') as number;
  await app.listen(appPort);
}
bootstrap();
