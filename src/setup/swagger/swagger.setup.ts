import { SwaggerModule } from '@nestjs/swagger';
import { SwaggerDocuments } from './swagger.document';
import { INestApplication } from '@nestjs/common';
import { Environment } from '@/helpers/constants/environments';
import { ConfigService } from '@nestjs/config';
import { INodeConfig } from '@/helpers/configs/config.interfaces';

//TODO:
// When you upload on the server you need to change the urls of Swagger && Prisma Studio
export function SwaggerSetup(app: INestApplication) {
  SwaggerModule.setup(
    app.get(ConfigService<INodeConfig>).get('APP_ENV') ===
      Environment.Development
      ? 'swagger/api'
      : 'swagger/api',
    app,
    SwaggerDocuments.appSwaggerDocument(app),
  );
}
