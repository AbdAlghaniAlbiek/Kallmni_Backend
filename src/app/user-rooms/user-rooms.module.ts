import { CommonModule } from '@/helpers/modules/common.module';
import { UserRoomsController } from './user-rooms.controller';
import { UserRoomsService } from './user-rooms.service';

@CommonModule({
  controllers: [UserRoomsController],
  providers: [UserRoomsService],
  exports: [UserRoomsService],
})
export class UserRoomsModule {}
