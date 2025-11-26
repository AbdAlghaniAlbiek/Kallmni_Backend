import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class App2Service {
  private counter = 0;

  constructor() {}

  makeCount() {
    this.counter += 1;
    console.log('second', this.counter);
  }
}
