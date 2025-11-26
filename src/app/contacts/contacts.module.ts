import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ContactsController } from './conatcts.controller';
import { CommonModule } from '@/helpers/modules/common.module';
import { ContactsService } from './contacts.service';

@CommonModule({
  controllers: [ContactsController],
  providers: [ContactsService],
})
export class ContactsModule {}
