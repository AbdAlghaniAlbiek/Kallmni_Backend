import { CurrentUser } from '@/helpers/decorators/current-user.decorator';
import { ApiController } from '@/helpers/decorators/swagger.decorator';
import {
  HttpCode,
  HttpStatus,
  Param,
  ParseBoolPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { User } from '@prisma/client';
import { UsersService } from './users.service';
import { UserAuthGuard } from '../auth/auth.guard';

@ApiController('users', 1)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @UseGuards(UserAuthGuard)
  @Post('change-connected-status/:isConnected')
  @HttpCode(HttpStatus.OK)
  async changeConnectedStatus(
    @Param('isConnected', ParseBoolPipe) isConnected: boolean,
    @CurrentUser() user: User,
  ) {
    await this.usersService.changeConnectedState(isConnected, user);
  }
}
