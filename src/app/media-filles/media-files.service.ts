import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
} from '@nestjs/common';
import {
  CreateMediaFileDto,
  CreateMediaFilesDto,
  // AssignMediaFilesToModel,
  // AssignMediaFileToModel,
  // CreateMediaFileDto,
  // CreateMediaFilesDto,
  MediaFileDto,
  // MediaFileCreateDto,
} from './media-fIles.dto';
import {
  getMaximumOrder,
  reorderItems,
} from '@/helpers/shared/order-operations.shared';
import {
  MediaFile,
  MediaFileModelType,
  PrismaClient,
  User,
} from '@prisma/client';
import * as fs from 'fs';
import { splitAtCapitalLetters } from '@/helpers/shared/string-operations.dto';
import { PrismaService } from '@/services/prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { INodeConfig } from '@/helpers/configs/config.interfaces';
// import { LockService } from '@getlarge/nestjs-tools-lock';
// import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class MediaFilesService {
  private logger: Logger;

  constructor(
    private prismaService: PrismaService,
    // private lockService: LockService,
    private nodeConfig: ConfigService<INodeConfig>,
  ) {
    this.logger = new Logger();
  }

  // onModuleDestroy() {
  //   this.lockService.close();
  // }

  // delete MediaFiles that doesn't belong to any row in the table
  // @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  // async deleteMediaFileCron(): Promise<void> {
  //   const lockKey = 'media-files-delete';
  //   const { value } = await this.lockService.lock(lockKey, 2000);

  //   //TODO:
  //   // Make your code here

  //   this.lockService.unlock(lockKey, value);
  // }

  // private async getLastOrderMediaFile(
  //   modelId: number,
  //   mediaFileModelType: MediaFileModelType,
  // ) {
  //   const models = await this.prismaService.mediaFile.findMany({
  //     where: { modelId, type: mediaFileModelType },
  //   });

  //   return getMaximumOrder(models);
  // }

  private async findMediaFile(id: number) {
    const mediaFile = await this.prismaService.mediaFile.findUnique({
      where: { id },
    });
    if (!mediaFile) {
      throw new NotFoundException(`media-file not found`);
    }

    return mediaFile;
  }

  async getMaxOrder(type: MediaFileModelType, userId: number) {
    const medialFiles = await this.prismaService.mediaFile.findMany({
      where: { userId, type },
    });

    let order = 0;
    if (medialFiles.length > 0) {
      medialFiles.forEach((mediaFile) => {
        if (mediaFile.order > order) order = mediaFile.order;
      });
    }

    return order;
  }

  async uploadOne(
    mediaFileModelType: MediaFileModelType,
    data: CreateMediaFileDto,
    file: Express.Multer.File,
    // user: User,
  ) {
    const mediaFile: MediaFileDto = {
      fileName: file.filename,
      originalFileName: file.originalname,
      fileType: file.mimetype,
      type: mediaFileModelType,
      path: `${this.nodeConfig.get('UPLOAD_PATH')}/file.path`,
    };

    const order = await this.getMaxOrder(
      mediaFileModelType,
      Number.parseInt(data.userId),
    );

    const createdMediaFile = await this.prismaService.mediaFile.create({
      data: {
        ...mediaFile,
        userId: Number.parseInt(data.userId),
        modelId: Number.parseInt(data.modelId),
        order: order + 1,
      },
    });

    return createdMediaFile;
  }

  async uploadMultiple(
    mediaFileModelType: MediaFileModelType,
    data: CreateMediaFilesDto,
    files: Array<Express.Multer.File>,
    // user: User,
  ) {
    const mediaFiles: MediaFileDto[] = [];
    files?.forEach((file) => {
      mediaFiles.push({
        fileName: file.filename,
        originalFileName: file.originalname,
        fileType: file.mimetype,
        type: mediaFileModelType,
        path: `${this.nodeConfig.get('UPLOAD_PATH')}/${file.filename}`,
      });
    });

    let order = await this.getMaxOrder(
      mediaFileModelType,
      Number.parseInt(data.userId),
    );
    const mediaFilesInstances: MediaFile[] = [];

    for (let i = 0; i < mediaFiles.length; i++) {
      const createdMediaFile = await this.prismaService.mediaFile.create({
        data: {
          ...mediaFiles[i],
          userId: Number.parseInt(data.userId),
          modelId: Number.parseInt(data.modelId),
          order: order + 1,
        },
      });

      ++order;
      mediaFilesInstances.push(createdMediaFile);
    }

    // const createdMediaFiles = await this.prismaService.mediaFile.createMany({
    //   data: mediaFiles.map((mediaFile) => {
    //     ++order;
    //     return {
    //       ...mediaFile,
    //       userId: user.id,
    //       order,
    //     };
    //   }),
    // });

    return mediaFilesInstances;
  }

  // async reorder(id: number, order: number) {
  //   const mediaFileBeforeUpdate = await this.findMediaFile(id);

  //   const mediaFileAfterUpdate = await this.prismaService.mediaFile.update({
  //     where: { id },
  //     data: { order },
  //   });

  //   const allMediaFilesOfModel = await this.prismaService.mediaFile.findMany({
  //     where: {
  //       modelId: mediaFileBeforeUpdate.modelId,
  //       type: mediaFileBeforeUpdate.type,
  //     },
  //   });

  //   await reorderItems(
  //     allMediaFilesOfModel,
  //     this.prismaService.mediaFile,
  //     mediaFileBeforeUpdate,
  //     mediaFileAfterUpdate,
  //   );

  //   return mediaFileAfterUpdate;
  // }

  // async sharedAssignOperation(id: number, modelId: number) {
  //   const updatedMediaFile = await this.prisma.mediaFile.update({
  //     where: { id },
  //     data: { modelId },
  //   });
  //   //TODO:
  //   updatedMediaFile.path =
  //     this.nodeConfig.get('APP_ENV') === Environment.Development
  //       ? `http://localhost:${this.nodeConfig.get('APP_PORT')}/${updatedMediaFile.path}`
  //       : ``;

  //   return updatedMediaFile;
  // }

  // async assignOne(data: AssignMediaFileToModel) {
  //   const { mediaFileId, modelId, mediaFileType, model, ...restData } = data;

  //   const isModelIdExist = await this.prismaService[model].findUnique({
  //     where: { id: modelId },
  //   });
  //   if (!isModelIdExist) {
  //     throw new BadRequestException(
  //       `${splitAtCapitalLetters(model)} with id: ${modelId} not found`,
  //     );
  //   }

  //   const isMediaFileIdExist = await this.prismaService.mediaFile.findUnique({
  //     where: { id: mediaFileId },
  //   });
  //   if (!isMediaFileIdExist) {
  //     throw new BadRequestException(`Media File with id: ${modelId} not found`);
  //   }

  //   const maximumOrder = await this.getLastOrderMediaFile(
  //     modelId,
  //     mediaFileType,
  //   );
  //   const mediaFile = await this.prismaService.mediaFile.update({
  //     where: { id: mediaFileId },
  //     data: { modelId, order: maximumOrder + 1, ...restData },
  //   });

  //   return mediaFile;
  // }
  // async assignMultiple(data: AssignMediaFilesToModel) {
  //   const { modelId, mediaFileType, mediaFilesInfo, model } = data;

  //   const isModelIdExist = await this.prismaService[model].findUnique({
  //     where: { id: modelId },
  //   });
  //   if (!isModelIdExist) {
  //     throw new BadRequestException(
  //       `${splitAtCapitalLetters(model)} with id: ${modelId} not found`,
  //     );
  //   }

  //   for (let i = 0; i < mediaFilesInfo.length; i++) {
  //     const isMediaFileIdExist = await this.prismaService.mediaFile.findUnique({
  //       where: { id: mediaFilesInfo[i].mediaFileId },
  //     });
  //     if (!isMediaFileIdExist) {
  //       throw new BadRequestException(
  //         `Media File with id: ${modelId} not found`,
  //       );
  //     }
  //   }

  //   let maximumOrder = await this.getLastOrderMediaFile(modelId, mediaFileType);
  //   const mediaFiles: MediaFile[] = [];

  //   for (let i = 0; i < mediaFilesInfo.length; i++) {
  //     const mediaFile = await this.prismaService.mediaFile.update({
  //       where: { id: mediaFilesInfo[i].mediaFileId },
  //       data: {
  //         width: mediaFilesInfo[i].width,
  //         height: mediaFilesInfo[i].height,
  //         modelId,
  //         order: maximumOrder + 1,
  //       },
  //     });
  //     mediaFiles.push(mediaFile);
  //     ++maximumOrder;
  //   }

  //   return mediaFiles;
  // }

  private async sharedDeleteOperation(id: number) {
    const deletedMediaFile = await this.prismaService.mediaFile.delete({
      where: { id },
    });
    if (deletedMediaFile) {
      fs.unlink(
        process.cwd() + '\\upload\\public\\' + deletedMediaFile.fileName,
        (err) => {
          if (err)
            throw new BadRequestException(
              `An error occurred when deleting the file`,
            );
        },
      );
    }

    return deletedMediaFile;
  }
  async delete(id: number) {
    await this.findMediaFile(id);
    const deletedMediaFile = await this.sharedDeleteOperation(id);

    return deletedMediaFile;
  }
  async deleteMany(ids: string) {
    const modifiedIds = ids.split(',').map((id) => Number.parseInt(id));
    const deletedFiles: any[] = [];
    for (let i = 0; i < modifiedIds.length; i++) {
      await this.findMediaFile(modifiedIds[i]);
      const deletedMediaFile = await this.sharedDeleteOperation(modifiedIds[i]);

      deletedFiles.push(deletedMediaFile);
    }

    return deletedFiles;
  }

  async getBasedOnModelType(
    mediaFileModelType: MediaFileModelType,
    modelId: number,
  ) {
    const mediaFiles = await this.prismaService.mediaFile.findMany({
      where: { modelId, type: mediaFileModelType },
    });

    return mediaFiles;
  }

  async getOne(id: number) {
    return await this.prismaService.mediaFile.findUnique({ where: { id } });
  }

  async getAllBasedIds(ids: number[]) {
    const mediaFiles = await this.prismaService.mediaFile.findMany({
      where: { id: { in: ids } },
    });
    return mediaFiles;
  }
}
