import { GenericBase } from '@/helpers/generic/generic.base';
import { PrismaService } from '@/services/prisma/prisma.service';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ContactCreateDto,
  ContactReadDto,
  ContactUpdateDto,
} from './contacts.dto';
import { Contact, User } from '@prisma/client';
import { EntityFilter, GetSuccessResponse } from '@/helpers/dto/response.dto';
import { checkEntityExist } from '@/services/prisma/prisma.helper';
import { paginateEntities } from '@/helpers/pagination/pagination.helper';
import { RoomsService } from '../rooms/rooms.service';

@Injectable()
export class ContactsService
  implements
    GenericBase<
      ContactCreateDto,
      ContactUpdateDto,
      ContactReadDto,
      Contact,
      User
    >
{
  constructor(private prisma: PrismaService) {}

  async create(data: ContactCreateDto, user: User) {
    const contactUser = await this.prisma.user.findFirst({
      where: { phoneNumber: data.phoneNumber },
    });
    if (!contactUser) {
      throw new BadRequestException(`There is no user with this phone number`);
    }

    if (user.id === contactUser.id) {
      throw new BadRequestException(`You can't add yourself as contact`);
    }

    const createdContact = await this.prisma.contact.create({
      data: { creatorUserId: user.id, name: data.name, userId: contactUser.id },
    });

    return createdContact;
  }

  async checkContactExist(creatorUserId, userId) {
    const contact = await this.prisma.contact.findFirst({
      where: { creatorUserId, userId },
    });
    if (!contact) {
      throw new NotFoundException(`Not found contact`);
    }

    return contact;
  }

  checkUserAuthorization(contact: Contact, user: User) {
    if (contact.creatorUserId !== user.id) {
      throw new ForbiddenException(
        `You don't own this contact so you can't perform this action`,
      );
    }
  }

  async update(id: number, data: ContactUpdateDto, user: User) {
    const contact = await checkEntityExist(
      this.prisma,
      'contact',
      id,
      'contact',
    );
    this.checkUserAuthorization(contact, user);

    const updatedContact = await this.prisma.contact.update({
      where: { id },
      data: { name: data.name },
    });

    return updatedContact;
  }

  async delete(id: number, user: User) {
    const contact = await checkEntityExist(
      this.prisma,
      'contact',
      id,
      'contact',
    );

    this.checkUserAuthorization(contact, user);

    const deletedContact = await this.prisma.contact.delete({
      where: { id },
    });

    return deletedContact;
  }

  async getOne(id: number, user: User) {
    const contact = await checkEntityExist(
      this.prisma,
      'contact',
      id,
      'contact',
      {
        where: { creatorUserId: user.id },
      },
    );

    // this.checkUserAuthorization(contact, user);

    return contact;
  }

  async getAll(data: EntityFilter<ContactReadDto>, user: User) {
    data.filter = { ...data.filter, creatorUserId: user.id } as any;

    const contacts = await paginateEntities<ContactReadDto, Contact>(
      this.prisma,
      data,
      'contact',
      {
        include: { user: true },
      },
    );

    return contacts;
  }

  async getAllHasRooms(
    // data: EntityFilter<ContactReadDto>,
    user: User,
  ) {
    // data.filter = {
    //   ...data.filter,
    //   creatorUserId: user.id,
    //   creatorUser: { rooms: { some: { userId: user.id } } },
    // } as any;

    // const contacts = await paginateEntities<ContactReadDto, Contact>(
    //   this.prisma,
    //   data,
    //   'contact',
    //   {
    //     include: { user: true },
    //   },
    // );

    const contacts = await this.prisma.contact.findMany({
      where: {
        creatorUserId: user.id,
        creatorUser: { rooms: { some: { userId: user.id } } },
      },
      include: { user: { include: { rooms: { where: {} } } } },
    });

    return contacts;
  }
}
