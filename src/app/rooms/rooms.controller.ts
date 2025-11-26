import { ApiController } from '@/helpers/decorators/swagger.decorator';
import { RoomsService } from './rooms.service';
import {
  RoomAddAdmins,
  RoomCreateDto,
  RoomReadDto,
  RoomUpdateDto,
} from './rooms.dto';
import { GenericBase } from '@/helpers/generic/generic.base';
import { $Enums, Room, User } from '@prisma/client';
import { EntityFilter, GetSuccessResponse } from '@/helpers/dto/response.dto';
import {
  Body,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '@/helpers/decorators/current-user.decorator';
import { UserAuthGuard } from '../auth/auth.guard';

@UseGuards(UserAuthGuard)
@ApiController('rooms', 1)
export class RoomsController
  implements
    GenericBase<
      RoomCreateDto,
      RoomUpdateDto,
      RoomReadDto & { userRooms: any },
      Room,
      User
    >
{
  constructor(private service: RoomsService) {}

  @Post('')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() data: RoomCreateDto, @CurrentUser() user: any) {
    return await this.service.create(data, user);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: number,
    @Body() data: RoomUpdateDto,
    @CurrentUser() user: any,
  ) {
    return await this.service.update(id, data, user);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async modifyAdmins(
    @Param('id') id: number,
    @Body() data: RoomAddAdmins,
    @CurrentUser() user: any,
  ) {
    return await this.service.modifyAdmins(id, data, user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id') id: number, @CurrentUser() user: any) {
    return await this.service.delete(id, user);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async getOne(@Param('id') id: number, @CurrentUser() user: any) {
    return await this.service.getOne(id, user);
  }

  @Get('')
  @HttpCode(HttpStatus.OK)
  async getAll(
    @Query() data: EntityFilter<RoomReadDto & { userRooms: any }>,
    @CurrentUser() user: any,
  ) {
    return await this.service.getAll(data, user);
  }
}
