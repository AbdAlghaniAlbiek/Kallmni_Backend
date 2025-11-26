// chat.gateway.ts
import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketServer,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { BadRequestException, UseGuards } from '@nestjs/common';
import { PrismaService } from '@/services/prisma/prisma.service';
import { UserAuthGuard } from '../auth/auth.guard';
import { ChatMessageService } from './chats.service';
import { UserRoomsService } from '../user-rooms/user-rooms.service';
import { User } from '@prisma/client';
import { ChatMessageCreateDto } from './chats.dto';
import { ChatAuthGuard } from './chat.guard';
import { RoomsService } from '../rooms/rooms.service';

@UseGuards(ChatAuthGuard)
@WebSocketGateway({
  cors: true,
  namespace: 'chats-gateway',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  //   private users = new Map<string, number>(); // socket.id -> userId

  constructor(
    private chatService: ChatMessageService,
    private roomsService: RoomsService,
  ) {}

  handleConnection(@ConnectedSocket() client: Socket) {
    try {
      console.log('print', client.id);
      //   const token = client.handshake.auth.token;
      //   const payload = this.jwtService.verify(token);
      //   console.log('You are connected');
      //   this.users.set(client.id, client['userId']); // store userId
      client.emit('connection', 'You are connected to server');
    } catch (e) {
      client.disconnect();
    }
  }

  handleDisconnect(@ConnectedSocket() client: Socket) {
    console.log('print2', client.id);

    // this.users.delete(client.id);
    client.emit('connection', 'You are disconnected from server');
  }

  @SubscribeMessage('join')
  async joinRoom(@ConnectedSocket() client: Socket) {
    const user = client['user'] as User;
    const rooms = await this.roomsService.joinRooms(user.id);

    client.join(rooms.map((room) => room.id.toString()));
    client.emit('join', "You're connected to your chats");
  }

  @SubscribeMessage('send-message-width-media-files')
  handleMessageWithMediaFile(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {
    this.server
      .to(data.roomId.toString())
      .emit('receive-message-with-media-files', data);
  }

  @SubscribeMessage('send-message')
  async handleMessage(
    @MessageBody() data: { roomId: number; message: ChatMessageCreateDto },
    @ConnectedSocket() client: Socket,
  ) {
    const result = await this.chatService.createOne(data.roomId, data.message);

    this.server.to(data.roomId.toString()).emit('receive-message', result);
    // client.broadcast
    //   .to(data.roomId.toString())
    //   .emit('receive-message', { roomId: data.roomId, chatMessages });
  }

  @SubscribeMessage('update-message')
  handleUpdateDMessage(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {
    this.server.to(data.roomId.toString()).emit('receive-update-message', data);
    // client.broadcast
    //   .to(data.roomId.toString())
    //   .emit('receive-message', { roomId: data.roomId, chatMessages });
  }

  @SubscribeMessage('send-delete-message')
  handleDeleteMessage(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {
    this.server.to(data.roomId.toString()).emit('receive-delete-message', data);
    // client.broadcast
    //   .to(data.roomId.toString())
    //   .emit('receive-message', { roomId: data.roomId, chatMessages });
  }

  @SubscribeMessage('change-status')
  handleChangeStatus(
    @MessageBody() data: { roomsIds: number[] },
    @ConnectedSocket() client: Socket,
  ) {
    this.server
      .to(data.roomsIds.map((roomId) => roomId.toString()))
      .emit('change-status');
    // client.broadcast
    //   .to(data.roomId.toString())
    //   .emit('receive-message', { roomId: data.roomId, chatMessages });
  }

  @SubscribeMessage('room-added')
  handleRoomAdded(
    @MessageBody() data: { roomsIds: number[] },
    @ConnectedSocket() client: Socket,
  ) {
    this.server
      .to(data.roomsIds.map((roomId) => roomId.toString()))
      .emit('room-added');
    // client.broadcast
    //   .to(data.roomId.toString())
    //   .emit('receive-message', { roomId: data.roomId, chatMessages });
  }
}
