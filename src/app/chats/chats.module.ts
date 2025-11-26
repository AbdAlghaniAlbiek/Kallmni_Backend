import { CommonModule } from '@/helpers/modules/common.module';
import { ChatMessageService } from './chats.service';
import { ChatsMessageController } from './chats.controller';
import { ChatGateway } from './chats.gateway';
import { UserRoomsModule } from '../user-rooms/user-rooms.module';
import { RoomsModule } from '../rooms/rooms.module';
import { MediaFilesModule } from '../media-filles/media-files.module';

@CommonModule({
  imports: [RoomsModule, MediaFilesModule],
  controllers: [ChatsMessageController],
  providers: [ChatMessageService, ChatGateway],
})
export class ChatMessagesModule {}
