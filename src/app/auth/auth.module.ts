import { CommonModule } from '@/helpers/modules/common.module';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { Module } from '@nestjs/common';

@CommonModule({ controllers: [AuthController], providers: [AuthService] })
// @Module({ controllers: [AuthController], providers: [AuthService] })
export class AuthModule {}
