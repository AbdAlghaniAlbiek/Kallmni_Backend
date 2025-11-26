import { ApiController } from '@/helpers/decorators/swagger.decorator';
import { ContactsService } from './contacts.service';
import { GenericBase } from '@/helpers/generic/generic.base';
import {
  ContactCreateDto,
  ContactReadDto,
  ContactUpdateDto,
} from './contacts.dto';
import { Contact, User } from '@prisma/client';
import { EntityFilter, GetSuccessResponse } from '@/helpers/dto/response.dto';
import {
  Body,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '@/helpers/decorators/current-user.decorator';
import { UserAuthGuard } from '../auth/auth.guard';

@UseGuards(UserAuthGuard)
@ApiController('contacts', 1)
export class ContactsController
  implements
    GenericBase<
      ContactCreateDto,
      ContactUpdateDto,
      ContactReadDto,
      Contact,
      User
    >
{
  constructor(private service: ContactsService) {}

  @Post('')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() data: ContactCreateDto, @CurrentUser() user: any) {
    return await this.service.create(data, user);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: ContactUpdateDto,
    @CurrentUser() user: any,
  ) {
    return await this.service.update(id, data, user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
  ) {
    return await this.service.delete(id, user);
  }

  @Get('has-rooms')
  @HttpCode(HttpStatus.OK)
  async getAllHasRooms(@CurrentUser() user: any) {
    return await this.service.getAllHasRooms(user);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async getOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
  ) {
    return await this.service.getOne(id, user);
  }

  @Get('')
  @HttpCode(HttpStatus.OK)
  async getAll(
    @Query() data: EntityFilter<ContactReadDto>,
    @CurrentUser() user: any,
  ) {
    return await this.service.getAll(data, user);
  }
}
