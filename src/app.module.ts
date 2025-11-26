import { Module } from '@nestjs/common';
import { ValidatorsModule } from './services/validators/validators.module';
import { PrismaModule } from './services/prisma/prisma.module';
import {
  // AzureConfig,
  bcryptConfig,
  dbConfig,
  jwtConfig,
  nodeConfig,
  throttlerConfig,
} from './helpers/configs/config.env';
import { ConfigModule, ConfigService } from '@nestjs/config';
import {
  AcceptLanguageResolver,
  CookieResolver,
  HeaderResolver,
  I18nAbstractLoaderOptions,
  I18nModule,
  QueryResolver,
} from 'nestjs-i18n';
import { INodeConfig } from './helpers/configs/config.interfaces';
import { join } from 'path';
import { Environment } from './helpers/constants/environments';
import { LocaleModule } from './services/localization/locale.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { UserRoomCreateDto } from './app/user-rooms/user-rooms.dto';
import { UserRoomsModule } from './app/user-rooms/user-rooms.module';
import { RoomsModule } from './app/rooms/rooms.module';
import { ChatMessagesModule } from './app/chats/chats.module';
import { AuthModule } from './app/auth/auth.module';
import { ContactsModule } from './app/contacts/contacts.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { App2Service } from './app2.service';
import { MediaFilesModule } from './app/media-filles/media-files.module';
import { UsersModule } from './app/users/users.module';

@Module({
  imports: [
    UserRoomsModule,
    RoomsModule,
    ChatMessagesModule,
    AuthModule,
    ContactsModule,
    MediaFilesModule,
    UsersModule,

    ValidatorsModule,
    PrismaModule,
    LocaleModule,

    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'upload'),
    }),

    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      expandVariables: true,
      load: [
        nodeConfig,
        bcryptConfig,
        dbConfig,
        jwtConfig,
        throttlerConfig,
        // AzureConfig,
      ],
    }),

    I18nModule.forRootAsync({
      resolvers: [
        new HeaderResolver(['lang']),
        AcceptLanguageResolver,
        new QueryResolver(['lang']),
      ],
      useFactory: (nodeConfig: ConfigService<INodeConfig>) => ({
        fallbackLanguage: 'ar',
        loaderOptions: <I18nAbstractLoaderOptions>{
          path: join(__dirname, '/helpers/i18n'),
          watch: true,
          includeSubfolders: true,
        },
        // typesOutputPath: join(
        //   __dirname,
        //   '../src/servcies/localization/i18n.generated.ts',
        // ),
        logging: nodeConfig.get('APP_ENV') === Environment.Development,
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AppController],
  providers: [AppService, App2Service],
})
export class AppModule {}
