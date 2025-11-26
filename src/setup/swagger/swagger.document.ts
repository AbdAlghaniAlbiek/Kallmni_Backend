import { AuthModule } from '@/app/auth/auth.module';
import { ChatMessagesModule } from '@/app/chats/chats.module';
import { MediaFilesModule } from '@/app/media-filles/media-files.module';
import { RoomsModule } from '@/app/rooms/rooms.module';
import { UserRoomsModule } from '@/app/user-rooms/user-rooms.module';
import { UsersModule } from '@/app/users/users.module';
import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

//TODO: You need to add the required modules to swagger interface
export class SwaggerDocuments {
  static appSwaggerDocument(app: INestApplication) {
    return SwaggerModule.createDocument(
      app,
      new DocumentBuilder()
        .setTitle('Kallmni Examinee APIs')
        .setDescription(
          'This is the visual representation of Kallmni APIs that can Examinee can consume them',
        )
        .addBearerAuth()
        .addSecurityRequirements('bearer')
        .setVersion('1.0')
        .build(),
      {
        deepScanRoutes: true,
        include: [
          UserRoomsModule,
          RoomsModule,
          ChatMessagesModule,
          AuthModule,
          MediaFilesModule,
          UsersModule,
        ],
      },
    );
  }
}
