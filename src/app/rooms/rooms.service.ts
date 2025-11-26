import { GenericBase } from '@/helpers/generic/generic.base';
import { PrismaService } from '@/services/prisma/prisma.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import {
  RoomAddAdmins,
  RoomCreateDto,
  RoomReadDto,
  RoomUpdateDto,
} from './rooms.dto';
import { $Enums, Room, User, UserRoom } from '@prisma/client';
import { EntityFilter, GetSuccessResponse } from '@/helpers/dto/response.dto';
import { checkEntityExist } from '@/services/prisma/prisma.helper';
import { paginateEntities } from '@/helpers/pagination/pagination.helper';

@Injectable()
export class RoomsService
  implements
    GenericBase<
      RoomCreateDto,
      RoomUpdateDto,
      RoomReadDto & { userRooms: any },
      Room,
      User
    >
{
  constructor(private prisma: PrismaService) {}

  async create(data: RoomCreateDto, user: User): Promise<Room> {
    if (data.type === 'Public' && !data.groupName) {
      throw new BadRequestException(`You should specify name of the group`);
    }

    const createdRoom = await this.prisma.room.create({
      data: {
        type: data.type,
        ...(data.groupName &&
          data.type === 'Public' && {
            ownerGroupUser: { connect: { id: user.id } },
          }),
        ...(data.groupName &&
          data.type === 'Public' && {
            groupName: data.groupName,
          }),
      },
    });

    return createdRoom;
  }

  async modifyAdmins(id: number, data: RoomAddAdmins, user: User) {
    const room = (await checkEntityExist(this.prisma, 'room', id, 'room', {
      include: {
        ownerGroupUser: true,
      },
    })) as Room & { ownerGroupUser: User };

    if (room.ownerGroupUser.id !== user.id) {
      throw new BadRequestException(
        `You can't add admins, because you aren't the owner of this group`,
      );
    }

    const updatedRoom = await this.prisma.room.update({
      where: { id },
      data: { groupAdmins: data.groupAdminsIds },
    });

    return updatedRoom;
  }

  async update(id: number, data: RoomUpdateDto, user: User): Promise<Room> {
    const room = (await checkEntityExist(this.prisma, 'room', id, 'room', {
      include: { userRooms: true },
    })) as Room & { userRooms: UserRoom[] };
    // if (room.type === 'Private') {
    //   throw new BadRequestException(`You can't add users to private chat`);
    // }

    if (
      room.type === 'Public' &&
      data.groupName &&
      room.ownerGroupUserId !== user.id
    ) {
      throw new BadRequestException(`You don't own this group chat`);
    }

    const userRoomsToDisconnect =
      data.userIds.length === 0
        ? room.userRooms.map((userRoom) => userRoom.userId)
        : room.userRooms
            .filter((userRoom) => !data.userIds.includes(userRoom.userId))
            .map((userRoom) => userRoom.userId);

    const updatedRoom = await this.prisma.room.update({
      where: { id },
      data: {
        ...(data.groupName &&
          room.type === 'Public' && { groupName: data.groupName }),
        userRooms: {
          ...(userRoomsToDisconnect.length > 0 && {
            disconnect: userRoomsToDisconnect.map((userId) => ({
              roomId_userId: `${room.id}_${userId}`,
            })),
          }),
          ...(data.userIds &&
            data.userIds.length > 0 && {
              connectOrCreate: data.userIds.map((userId) => ({
                create: {
                  roomId_userId: `${room.id}_${userId}`,
                  user: { connect: { id: userId } },
                },
                where: {
                  roomId_userId: `${room.id}_${userId}`,
                },
              })),
            }),
        },
      },
    });

    return updatedRoom;
  }

  async delete(id: number, user: User): Promise<Room> {
    const room = (await checkEntityExist(this.prisma, 'room', id, 'room', {
      include: { userRooms: true },
    })) as Room & { userRooms: UserRoom[] };

    // if (room.type === 'Private') {
    //   throw new BadRequestException(
    //     `You can't perform this operation on private chat`,
    //   );
    // }

    if (room.type === 'Public' && room.ownerGroupUserId !== user.id) {
      throw new BadRequestException(`You don't own this group chat`);
    }

    if (room.userRooms.length > 0) {
      throw new BadRequestException(
        `You can't delete a chat room until delete all users' rooms that are connected to it`,
      );
    }

    const deletedRoom = await this.prisma.room.delete({ where: { id } });
    return deletedRoom;
  }

  async getOne(id: number, user: User): Promise<Room> {
    const room = (await checkEntityExist(this.prisma, 'room', id, 'room', {
      where: { userRooms: { some: { userId: user.id } } },
    })) as Room;

    return room;
  }

  async getAll(
    data: EntityFilter<RoomReadDto & { userRooms: any }>,
    user: User,
  ): Promise<GetSuccessResponse<Room>> {
    data.filter = {
      ...data.filter,
      deletedAt: null,
      userRooms: { some: { userId: user.id } },
    };

    const rooms = await paginateEntities<RoomReadDto, Room>(
      this.prisma,
      data,
      'room',
    );

    return rooms;
  }

  async joinRooms(userId: number) {
    const rooms = await this.prisma.room.findMany({
      where: { userRooms: { some: { userId } } },
    });

    return rooms;
  }

  async createRoomWithUserRooms(senderId: number, receiverId: number) {
    const room = await this.prisma.room.create({
      data: { type: 'Private' },
    });

    const userRoomSender = await this.prisma.userRoom.create({
      data: {
        roomId: room.id,
        userId: senderId,
        roomId_userId: `${room.id}_${senderId}`,
      },
    });
    const userRoomReceiver = await this.prisma.userRoom.create({
      data: {
        roomId: room.id,
        userId: receiverId,
        roomId_userId: `${room.id}_${receiverId}`,
      },
    });

    return {
      roomId: room.id,
      userRoomReceiver,
      userRoomSender,
    };
  }
}
