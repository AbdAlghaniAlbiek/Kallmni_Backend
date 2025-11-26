import { CommonModule } from '@/helpers/modules/common.module';
import { UserRoomsController } from '../user-rooms/user-rooms.controller';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@CommonModule({
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
