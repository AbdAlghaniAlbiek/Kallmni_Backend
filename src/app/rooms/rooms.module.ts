import { CommonModule } from '@/helpers/modules/common.module';
import { RoomsController } from './rooms.controller';
import { RoomsService } from './rooms.service';

@CommonModule({
  controllers: [RoomsController],
  providers: [RoomsService],
  exports: [RoomsService],
})
export class RoomsModule {}
