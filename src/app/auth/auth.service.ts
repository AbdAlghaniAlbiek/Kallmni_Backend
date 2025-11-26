import { PrismaService } from '@/services/prisma/prisma.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import { RegisterAuthDto, SignInAuthDto } from './auth.dto';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import { omit } from '@/helpers/shared/object-operations.shared';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  private async createAccessToken(user: User) {
    const accessToken = await this.jwtService.sign({
      id: user.id,
      name: user.name,
    });

    return accessToken;
  }

  async register(data: RegisterAuthDto) {
    const { email, name, password, phoneNumber, ...restData } = data;

    const isUserWithPhoneNumberALreadyExist = await this.prisma.user.findFirst({
      where: { phoneNumber: data.phoneNumber },
    });
    if (isUserWithPhoneNumberALreadyExist) {
      throw new BadRequestException(
        `There is another user with same phone number`,
      );
    }

    const user = await this.prisma.user.create({
      data: {
        email,
        name,
        password,
        phoneNumber,
        ...restData,
      },
    });

    const accessToken = await this.createAccessToken(user);

    const modUser = omit(user, ['password']);

    return { accessToken, user: modUser };
  }

  async signIn(data: SignInAuthDto) {
    const { phoneNumber, password, ...restData } = data;

    const isUserAuth = await this.prisma.user.findFirst({
      where: { phoneNumber, password },
    });
    if (!isUserAuth) {
      throw new BadRequestException(`Your credentials incorrect`);
    }

    if (restData.keepMeSignedIn) {
      await this.prisma.user.update({
        where: { id: isUserAuth.id },
        data: { keepMeSignedIn: data.keepMeSignedIn },
      });
    }

    const modUser = omit(isUserAuth, ['password']);

    const accessToken = await this.createAccessToken(isUserAuth);

    return { user: modUser, accessToken };
  }
}
