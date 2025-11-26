import { ApiController } from '@/helpers/decorators/swagger.decorator';
import { UserRoomsService } from './user-rooms.service';
import { UserRoomCreateDto } from './user-rooms.dto';
import {
  Body,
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
import { UserAuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '@/helpers/decorators/current-user.decorator';
import { User } from '@prisma/client';

@UseGuards(UserAuthGuard)
@ApiController('user-rooms', 1)
export class UserRoomsController {
  constructor(private service: UserRoomsService) {}

  @Post('')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() data: UserRoomCreateDto) {
    return await this.service.create(data);
  }

  // @Put(':id')
  // @HttpCode(HttpStatus.OK)
  // async delete(
  //   @Param('id', ParseIntPipe) roomId: number,
  //   @CurrentUser() user: any,
  // ) {
  //   return await this.service.delete(roomId, user.id);
  // }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAll(@CurrentUser() user: any) {
    return await this.service.getAll(user.id);
  }

  @Get('get-chat-messages/:roomId')
  @HttpCode(HttpStatus.OK)
  async getUserRoom(
    @Query('roomId', ParseIntPipe) roomId: number,
    @CurrentUser() user: User,
  ) {
    return await this.service.getUserRoom(roomId, user.id);
  }

  @Get('get-room-between-receiver-sender')
  @HttpCode(HttpStatus.OK)
  async getRoomBetweenReceiverAndSender(
    @Query('senderId', ParseIntPipe) senderId: number,
    @Query('receiverId', ParseIntPipe) receiverId: number,
  ) {
    return await this.service.getRoomBetweenReceiverAndSender(
      senderId,
      receiverId,
    );
  }

  // @Put('make-user-rooms-connected/:ids')
  // @HttpCode(HttpStatus.OK)
  // async makeUserRoomsConnected(@Query('ids') ids: string) {
  //   return await this.service.makeUserRoomsConnected(
  //     ids.split(',').map((id) => Number.parseInt(id)),
  //   );
  // }
}
