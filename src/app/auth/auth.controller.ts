import { ApiController } from '@/helpers/decorators/swagger.decorator';
import { AuthService } from './auth.service';
import { RegisterAuthDto, SignInAuthDto } from './auth.dto';
import { Body, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { PublicAPI } from '@/helpers/guard/meta/public.meta';

@ApiController('auth', 1)
export class AuthController {
  constructor(private service: AuthService) {}

  @PublicAPI()
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() data: RegisterAuthDto) {
    return await this.service.register(data);
  }

  @PublicAPI()
  @Post('sign-in')
  @HttpCode(HttpStatus.OK)
  async signIn(@Body() data: SignInAuthDto) {
    return await this.service.signIn(data);
  }
}
