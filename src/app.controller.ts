import { Controller, HttpCode, HttpStatus, Post, Scope } from '@nestjs/common';
import { AppService } from './app.service';
import { App2Service } from './app2.service';
import { ApiController } from './helpers/decorators/swagger.decorator';
import { ApiTags } from '@nestjs/swagger';

// @ApiController('test', 1)
@ApiTags('test')
@Controller({ path: 'test', version: '1', scope: Scope.REQUEST })
export class AppController {
  constructor(
    private appService: AppService,
    private app2Service: App2Service,
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  makeCount() {
    this.app2Service.makeCount();
    this.appService.makeCount();
  }
}
