import { PrismaService } from '@/services/prisma/prisma.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import { UserRoomCreateDto } from './user-rooms.dto';
import { UserRoom } from '@prisma/client';

@Injectable()
export class UserRoomsService {
  constructor(private prisma: PrismaService) {}

  async create(data: UserRoomCreateDto) {
    const isUserRoomExist = await this.prisma.userRoom.findFirst({
      where: { roomId_userId: `${data.roomId}_${data.userId}` },
    });
    if (isUserRoomExist) {
      throw new BadRequestException(`User_room is already exist`);
    }

    const createdUserRoom = await this.prisma.userRoom.create({
      data: {
        roomId: data.roomId,
        userId: data.userId,
        roomId_userId: `${data.roomId}_${data.userId}`,
      },
    });

    return createdUserRoom;
  }

  // async delete(roomId: number, userId: number) {
  //   const deletedUserRoom = await this.prisma.userRoom.delete({
  //     where: { roomId_userId: `${roomId}_${userId}` },
  //   });

  //   return deletedUserRoom;
  // }

  async getAll(userId: number) {
    const rooms = await this.prisma.room.findMany({
      where: { userRooms: { some: { userId } }, deletedAt: null },
      include: {
        ownerGroupUser: true,
        userRooms: { include: { user: true } },
      },
    });

    // const userRooms = await this.prisma.userRoom.findMany({
    //   where: { userId },
    //   include: { room: { include: { ownerGroupUser: true } } },
    // });

    return rooms;
  }

  async getUserRoom(roomId: number, userId: number) {
    return await this.prisma.userRoom.findFirst({
      where: { roomId, userId },
      include: { messages: true },
    });
  }

  async getRoomBetweenReceiverAndSender(senderId: number, receiverId: number) {
    const rooms = await this.prisma.room.findMany({
      where: {
        userRooms: {
          some: { userId: senderId },
        },
      },
      include: {
        userRooms: true,
      },
    });

    if (rooms.length > 0) {
      const room = rooms.find((room) =>
        room.userRooms.some((userRoom) => userRoom.userId === receiverId),
      );
      return room;
    } else {
      return null;
    }
  }

  // async makeUserRoomsConnected(userRoomsIds: number[]) {
  //   const userRooms: UserRoom[] = [];
  //   for (let i = 0; i < userRoomsIds.length; i++) {
  //     const result = await this.prisma.userRoom.update({
  //       where: {
  //         roomId_userId: userRoomsIds[i].toString(),
  //       },
  //       data: { isConnected: true },
  //     });

  //     userRooms.push(result);
  //   }

  //   return userRooms;
  // }
}
