import { Inject, Injectable, Scope } from '@nestjs/common';

@Injectable({ scope: Scope.REQUEST })
export class AppService {
  private counter = 0;

  constructor() {}

  makeCount() {
    this.counter += 1;
    console.log('first', this.counter);
  }
}
