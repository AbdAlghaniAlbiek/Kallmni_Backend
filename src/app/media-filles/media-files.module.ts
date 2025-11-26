import { Module } from '@nestjs/common';
import { MediaFilesController } from './media-files.controller';
import { MediaFilesService } from './media-files.service';
import { MulterModule } from '@nestjs/platform-express';
// import { LockModule } from '@getlarge/nestjs-tools-lock';
import { ConfigService } from '@nestjs/config';
import { CommonModule } from '@/helpers/modules/common.module';
// import { IRedisConfig } from '@/helpers/configs/config.interfaces';

@CommonModule({
  imports: [
    MulterModule.register(),
    // LockModule.forRootAsync({
    //   useFactory: (redisConfig: ConfigService<IRedisConfig>) => ({
    //     redis: {
    //       host: redisConfig.get('REDIS_HOST'),
    //       port: redisConfig.get('REDIS_PORT'),
    //     },
    //   }),
    //   inject: [ConfigService],
    // }),
  ],
  controllers: [MediaFilesController],
  providers: [MediaFilesService],
  exports: [MediaFilesService],
})
export class MediaFilesModule {}
