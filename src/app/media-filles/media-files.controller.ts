import { ApiController } from '@/helpers/decorators/swagger.decorator';
import { MediaFilesService } from './media-files.service';
import {
  Body,
  Delete,
  Get,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UploadedFiles,
  UseGuards,
} from '@nestjs/common';
import {
  acceptedFilesFilter,
  multiMediaFilesConditions,
  notAcceptedFileFilter,
  UploadMultipleFilesForSingleField,
  UploadSingleFile,
} from './media-files.helper';
import {
  acceptedImagesExtensions,
  notAcceptedFilesExtensions,
} from './media-files.constants';
import { MediaFileModelType, User } from '@prisma/client';
import {
  AssignMediaFilesToModel,
  AssignMediaFileToModel,
  // AssignMediaFilesToModel,
  // AssignMediaFileToModel,
  CreateMediaFileDto,
  CreateMediaFilesDto,
} from './media-fIles.dto';
import { CurrentUser } from '@/helpers/decorators/current-user.decorator';
import { UserAuthGuard } from '../auth/auth.guard';

@UseGuards(UserAuthGuard)
@ApiController('media-files', 1)
export class MediaFilesController {
  constructor(private service: MediaFilesService) {}

  @Post('upload-media-file/:mediaFileType')
  @UploadSingleFile(
    ['MessageMediaFile'],
    'file',
    1024 * 1024 * 30,
    notAcceptedFileFilter(notAcceptedFilesExtensions),
  )
  async uploadOneMediaFile(
    @Param('mediaFileType') modelType: MediaFileModelType,
    @UploadedFile() file: Express.Multer.File,
    @Body() data: CreateMediaFileDto,
    // @CurrentUser() user: User,
  ) {
    return await this.service.uploadOne(modelType, data, file);
  }

  @Post('upload-user-image/:mediaFileType')
  @UploadSingleFile(
    ['MessageMediaFile'],
    'image',
    1024 * 1024 * 20,
    acceptedFilesFilter(acceptedImagesExtensions),
  )
  uploadOneMediaFIe(
    @Param('mediaFileType', new ParseEnumPipe(MediaFileModelType))
    modelType: MediaFileModelType,
    @UploadedFile() file: Express.Multer.File,
    @Body() data: CreateMediaFileDto,
    @CurrentUser() user: User,
  ) {
    console.log(data);
    return;

    // return await this.service.uploadOne(modelType, file);
  }

  @Post('upload-media-files/:mediaFileType')
  @UploadMultipleFilesForSingleField(
    ['UserImage'],
    'files',
    15,
    1024 * 1024 * 30,
    multiMediaFilesConditions(
      { mimetypes: acceptedImagesExtensions, isAccepted: true },
      1024 * 1024 * 90,
    ),
  )
  async uploadMultipleMediaFiles(
    @Param('modelType', new ParseEnumPipe(MediaFileModelType))
    modelType: MediaFileModelType,
    @Body() data: CreateMediaFilesDto,
    @UploadedFiles() files: Array<Express.Multer.File>,
    // @CurrentUser() user: User,
  ) {
    return await this.service.uploadMultiple(modelType, data, files);
  }

  // @Patch('assign-mediaFile-to-model')
  // async assignOne(@Body() data: AssignMediaFileToModel) {
  //   return await this.service.assignOne(data);
  // }

  // @Patch('assign-mediaFiles-to-model')
  // async assignMultiple(@Body() data: AssignMediaFilesToModel) {
  //   return await this.service.assignMultiple(data);
  // }

  @Delete(':id')
  async deleteOne(@Param('id', ParseIntPipe) id: number) {
    return await this.service.delete(id);
  }

  @Delete('multiple/:ids')
  async deleteMultiple(@Param('ids') ids: string) {
    return await this.service.deleteMany(ids);
  }

  // @Patch(':id/reorder/:order')
  // async reorder(
  //   @Param('id', ParseIntPipe) id: number,
  //   @Param('order', ParseIntPipe) order: number,
  // ) {
  //   return await this.service.reorder(id, order);
  // }

  @Get('based-model-type')
  async getBasedOnModelType(
    @Query('modelType', new ParseEnumPipe(MediaFileModelType))
    modelType: MediaFileModelType,
    @Query('modelId', ParseIntPipe) modelId: number,
  ) {
    return await this.service.getBasedOnModelType(
      modelType,
      Number.parseInt(modelId.toString()),
    );
  }

  @Get(':id')
  async getOne(@Param('id', ParseIntPipe) id: number) {
    return await this.service.getOne(id);
  }
}
