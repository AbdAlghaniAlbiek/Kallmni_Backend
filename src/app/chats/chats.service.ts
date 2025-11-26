import { GenericBase } from '@/helpers/generic/generic.base';
import { PrismaService } from '@/services/prisma/prisma.service';
import {
  BadGatewayException,
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import {
  ChatMessageCreateDto,
  ChatMessageReadDto,
  ChatMessageUpdateDto,
  CreateMessageWithMediaFileDto,
} from './chats.dto';
import { ChatMessage, User } from '@prisma/client';
import { EntityFilter, GetSuccessResponse } from '@/helpers/dto/response.dto';
import { checkEntityExist } from '@/services/prisma/prisma.helper';
import { paginateEntities } from '@/helpers/pagination/pagination.helper';
import { MediaFilesService } from '../media-filles/media-files.service';
import { RoomsService } from '../rooms/rooms.service';
import { v4 as uuid } from 'uuid';
import { chatMessages } from 'prisma/seeds/chat-messages/chat-messages.data';
import { DeleteOption } from './chats.constants';
import { send } from 'process';

@Injectable()
export class ChatMessageService {
  constructor(
    private prisma: PrismaService,
    private mediaFiles: MediaFilesService,
    private roomsService: RoomsService,
  ) {}

  async create(data: ChatMessageCreateDto, user?: User) {
    const { senderId, receiverId, userRoomId, ...restData } = data;

    const chatMessage = await this.prisma.chatMessage.create({
      data: {
        receiverId,
        senderId,
        userRoomId,
        tag: uuid(),

        ...(restData.message && { message: restData.message }),
        // ...(restData.mediaFiles && { mediaFiles: restData.mediaFiles }),
      },
    });

    return chatMessage;
  }

  async createMany(roomId: number, data: ChatMessageCreateDto[]) {
    const tag = uuid();
    const chatMessages = await this.prisma.chatMessage.createMany({
      data: data.map((item) => {
        const { senderId, receiverId, userRoomId, ...restData } = item;

        return {
          receiverId,
          senderId,
          userRoomId,
          tag,

          ...(restData.message && { message: restData.message }),
          ...(restData.mediaFiles && { mediaFiles: restData.mediaFiles }),
        };
      }),
    });

    await this.prisma.chatMessage.createMany({
      data: data.map((item) => {
        const { senderId, receiverId, userRoomId, ...restData } = item;

        return {
          receiverId,
          senderId,
          userRoomId: `${roomId}_${receiverId}`,
          tag,

          ...(restData.message && { message: restData.message }),
          ...(restData.mediaFiles && { mediaFiles: restData.mediaFiles }),
        };
      }),
    });

    const messages = await this.prisma.chatMessage.findMany({
      orderBy: { createdAt: 'desc' },
      take: chatMessages.count,
    });

    return messages;
  }

  async update(id: number, data: ChatMessageUpdateDto, user: User) {
    if (!data.message && data.mediaFiles?.length === 0) {
      throw new BadRequestException(
        `You should send either message or mediaFilesIds !!`,
      );
    }

    await checkEntityExist(this.prisma, 'chatMessage', id, 'chat-message');

    const updatedChatMessage = await this.prisma.chatMessage.update({
      where: { id },
      data: { message: data.message, mediaFilesIds: data.mediaFiles },
    });

    if (updatedChatMessage.mediaFilesIds.length > 0) {
      const mediaFiles = await this.mediaFiles.getAllBasedIds(
        updatedChatMessage.mediaFilesIds,
      );
      updatedChatMessage['mediaFiles'] = mediaFiles;
    }

    const chat = (
      await this.prisma.chatMessage.findMany({
        where: { tag: updatedChatMessage.tag },
      })
    ).find((chat) => chat.id !== updatedChatMessage.id);
    const updatedChatReceiver = await this.prisma.chatMessage.update({
      where: {
        id: chat?.id,
      },
      data: { message: data.message, mediaFilesIds: data.mediaFiles },
    });
    if (updatedChatReceiver.mediaFilesIds.length > 0) {
      const mediaFiles = await this.mediaFiles.getAllBasedIds(
        updatedChatReceiver.mediaFilesIds,
      );
      updatedChatReceiver['mediaFiles'] = mediaFiles;
    }

    return {
      roomId: updatedChatMessage.userRoomId.split('_')[0],
      sender: {
        id: updatedChatMessage.senderId,
        chatMessage: updatedChatMessage,
      },
      receiver: {
        id: updatedChatMessage.receiverId,
        chatMessage: updatedChatReceiver,
      },
    };
  }

  async delete(id: number, deleteOption: DeleteOption, user: User) {
    await checkEntityExist(this.prisma, 'chatMessage', id, 'chat-message');
    //TODO:
    // Delete media files if the message is deleted from two sides of the room of all sides if it was public room

    let senderChatMessage: ChatMessage;
    let receiverChatMessage: any = null;
    if (deleteOption === DeleteOption.DeleteForMe) {
      const deletedChatMessage = await this.prisma.chatMessage.delete({
        where: { id },
      });
      senderChatMessage = deletedChatMessage;
    } else {
      const deletedChatMessage = await this.prisma.chatMessage.delete({
        where: { id },
      });
      senderChatMessage = deletedChatMessage;

      const chat = (
        await this.prisma.chatMessage.findMany({
          where: { tag: deletedChatMessage.tag },
        })
      ).find((chat) => chat.id !== deletedChatMessage.id);

      const deletedChatMessageReceiver = await this.prisma.chatMessage.delete({
        where: { id: chat?.id },
      });
      receiverChatMessage = deletedChatMessageReceiver;
    }

    return {
      roomId: senderChatMessage.userRoomId.split('_')[0],
      sender: {
        id: senderChatMessage.senderId,
        chatMessage: senderChatMessage,
      },
      receiver: {
        id: senderChatMessage.receiverId,
        chatMessage: receiverChatMessage,
      },
    };
  }

  // async getOne(id: number, user: User) {
  //   const chatMessage = await this.prisma.chatMessage.findUnique({
  //     where: { id },
  //   });

  //   return chatMessage!;
  // }

  async getAll(data: EntityFilter<ChatMessageReadDto>, user: User) {
    const filterDeletedAt = data['filter[deletedAt]'] as any;
    const filterUserRoomId = data['filter[userRoomId]'] as any;
    const offset = data['pagination[offset]'] as any;
    const limit = data['pagination[limit]'] as any;
    const field = data['order[field]'] as any;
    const direction = data['order[direction]'] as any;

    const chats = await this.prisma.chatMessage.findMany({
      ...((filterDeletedAt || filterUserRoomId) && {
        where: {
          ...(filterDeletedAt && { deletedAt: null }),
          ...(filterUserRoomId && { userRoomId: filterUserRoomId }),
          // userRoom: { userId: user.id },
        },
      }),
      ...((offset || limit) && {
        skip: Number.parseInt(offset),
        take: Number.parseInt(limit),
      }),
      ...((field || direction) && {
        orderBy: { [field]: direction },
      }),
    });

    if (chats.length > 0) {
      for (let i = 0; i < chats.length; i++) {
        const mediaFiles = await this.mediaFiles.getAllBasedIds(
          chats[i].mediaFilesIds,
        );

        chats[i]['mediaFiles'] = mediaFiles;
      }
    }

    const chatsCount = await this.prisma.chatMessage.count({
      ...((filterDeletedAt || filterUserRoomId) && {
        where: {
          ...(filterDeletedAt && { deletedAt: null }),
          ...(filterUserRoomId && { userRoomId: filterUserRoomId }),
          // userRoom: { userId: user.id },
        },
      }),
    });

    return {
      data: chats,
      meta: { count: chatsCount, page: offset + limit / limit },
    };
  }

  async createRoomForNotExistContact(
    roomId: number,
    senderId: number,
    receiverId: number,
  ) {
    let createdUserRoomSender;
    let createdUserRoomReceiver;
    let createdRoomId;

    if (roomId === 0) {
      const { userRoomReceiver, userRoomSender, roomId } =
        await this.roomsService.createRoomWithUserRooms(senderId, receiverId);

      createdUserRoomSender = userRoomSender;
      createdUserRoomReceiver = userRoomReceiver;
      createdRoomId = roomId;
    }

    return { createdUserRoomReceiver, createdUserRoomSender, createdRoomId };
  }

  async createOne(roomId: number, data: ChatMessageCreateDto) {
    const { senderId, receiverId, userRoomId, ...restData } = data;

    const tag = uuid();
    const { createdRoomId, createdUserRoomReceiver, createdUserRoomSender } =
      await this.createRoomForNotExistContact(
        roomId,
        data.senderId,
        data.receiverId,
      );

    const chatMessage = await this.prisma.chatMessage.create({
      data: {
        receiverId,
        senderId,
        userRoomId: createdUserRoomSender
          ? createdUserRoomSender.roomId_userId
          : userRoomId,
        tag,

        ...(restData.message && { message: restData.message }),
        isVoiceMessage: JSON.parse(data.isVoiceMessage),
        // ...(restData.mediaFiles && { mediaFiles: restData.mediaFiles }),
      },
    });

    const chatMessageReceiver = await this.prisma.chatMessage.create({
      data: {
        receiverId,
        senderId,
        userRoomId: createdUserRoomReceiver
          ? createdUserRoomReceiver.roomId_userId
          : `${roomId}_${receiverId}`,
        tag,

        ...(restData.message && { message: restData.message }),
        // ...(restData.mediaFiles && { mediaFiles: restData.mediaFiles }),
      },
    });

    return {
      roomId: createdRoomId ?? roomId,
      sender: { id: data.senderId, chatMessage },
      receiver: { id: data.receiverId, chatMessage: chatMessageReceiver },
    };
  }

  async createWithMediaFiles(
    data: CreateMessageWithMediaFileDto,
    files: Array<Express.Multer.File>,
  ) {
    const tag = uuid();
    const roomId = data.userRoomId.split('_')[0];
    const { createdRoomId, createdUserRoomReceiver, createdUserRoomSender } =
      await this.createRoomForNotExistContact(
        Number.parseInt(roomId),
        Number.parseInt(data.senderId),
        Number.parseInt(data.receiverId),
      );

    const chatMessageSender = await this.prisma.chatMessage.create({
      data: {
        ...(data.message && { message: data.message }),
        userRoomId: createdUserRoomSender
          ? createdUserRoomSender.roomId_userId
          : data.userRoomId,
        receiverId: Number.parseInt(data.receiverId),
        senderId: Number.parseInt(data.senderId),
        tag,
        isVoiceMessage: JSON.parse(data.isVoiceMessage),
      },
    });
    const mediaFiles = await this.mediaFiles.uploadMultiple(
      'MessageMediaFile',
      { modelId: chatMessageSender.id.toString(), userId: data.senderId },
      files,
    );
    const updatedChatMessageSender = await this.prisma.chatMessage.update({
      where: {
        id: chatMessageSender.id,
      },
      data: { mediaFilesIds: mediaFiles.map((m) => m.id) },
    });
    updatedChatMessageSender['mediaFiles'] = mediaFiles;

    const chatMessageReceiver = await this.prisma.chatMessage.create({
      data: {
        ...(data.message && { message: data.message }),
        userRoomId: createdUserRoomReceiver
          ? createdUserRoomReceiver.roomId_userId
          : `${roomId}_${data.receiverId}`,
        receiverId: Number.parseInt(data.receiverId),
        senderId: Number.parseInt(data.senderId),
        tag,
        isVoiceMessage: JSON.parse(data.isVoiceMessage),
      },
    });
    const mediaFilesReceiver = await this.mediaFiles.uploadMultiple(
      'MessageMediaFile',
      { modelId: chatMessageReceiver.id.toString(), userId: data.receiverId },
      files,
    );
    const updatedChatMessageReceiver = await this.prisma.chatMessage.update({
      where: { id: chatMessageReceiver.id },
      data: { mediaFilesIds: mediaFilesReceiver.map((m) => m.id) },
    });
    updatedChatMessageReceiver['mediaFiles'] = mediaFilesReceiver;

    return {
      roomId: createdRoomId ?? roomId,
      sender: { id: data.senderId, chatMessage: updatedChatMessageSender },
      receiver: {
        id: data.receiverId,
        chatMessage: updatedChatMessageReceiver,
      },
    };
  }
}
