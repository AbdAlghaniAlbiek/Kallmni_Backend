import { ApiController } from '@/helpers/decorators/swagger.decorator';
import { GenericBase } from '@/helpers/generic/generic.base';
import {
  ChatMessageCreateDto,
  ChatMessageReadDto,
  ChatMessageUpdateDto,
  CreateMessageWithMediaFileDto,
} from './chats.dto';
import { ChatMessage, MediaFileModelType, User } from '@prisma/client';
import { EntityFilter, GetSuccessResponse } from '@/helpers/dto/response.dto';
import { ChatMessageService } from './chats.service';
import {
  Body,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseEnumPipe,
  Post,
  Put,
  Query,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@/helpers/decorators/current-user.decorator';
import { UserAuthGuard } from '../auth/auth.guard';
import {
  notAcceptedFileFilter,
  randomFileName,
  UploadMultipleFilesForSingleField,
  UploadSingleFile,
} from '../media-filles/media-files.helper';
import { notAcceptedFilesExtensions } from '../media-filles/media-files.constants';
import { CreateMediaFileDto } from '../media-filles/media-fIles.dto';
import { MediaFilesService } from '../media-filles/media-files.service';
import { FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { join } from 'path';
import { DeleteOption } from './chats.constants';

@UseGuards(UserAuthGuard)
@ApiController('chat-messages', 1)
export class ChatsMessageController {
  constructor(private service: ChatMessageService) {}

  @Post()
  @UseInterceptors(
    FilesInterceptor('files', 20, {
      limits: {
        fileSize: 1024 * 1024 * 25,
      },
      storage: diskStorage({
        destination:
          process.env.PublicLocalStoragePath ||
          join(process.cwd(), 'upload/public'),

        filename: randomFileName(),
      }),
      fileFilter: notAcceptedFileFilter(notAcceptedFilesExtensions),
    }),
  )
  async createWithMediaFIles(
    @UploadedFiles() files,
    @Body() data: CreateMessageWithMediaFileDto,
  ) {
    return await this.service.createWithMediaFiles(data, files);
  }

  @Post('')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() data: ChatMessageCreateDto, @CurrentUser() user: any) {
    return await this.service.create(data, user);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: number,
    @Body() data: ChatMessageUpdateDto,
    @CurrentUser() user: any,
  ) {
    return await this.service.update(id, data, user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(
    @Query('delete-option', new ParseEnumPipe(DeleteOption))
    deleteOption: DeleteOption,
    @Param('id') id: number,
    @CurrentUser() user: any,
  ) {
    return await this.service.delete(id, deleteOption, user);
  }

  // @Get(':id')
  // @HttpCode(HttpStatus.OK)
  // async getOne(@Param('id') id: number, @CurrentUser() user: any) {
  //   return await this.service.getOne(id, user);
  // }

  @Get('')
  @HttpCode(HttpStatus.OK)
  async getAll(
    @Query() data: EntityFilter<ChatMessageReadDto>,
    @CurrentUser() user: any,
  ) {
    return await this.service.getAll(data, user);
  }
}
