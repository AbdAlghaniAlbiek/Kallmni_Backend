import { Global, Module } from '@nestjs/common';
import { IsRef } from './isRef.validator';
import { IsPrismaModel } from './isPrisma-model-string.validator';

@Global()
@Module({
  providers: [IsRef, IsPrismaModel],
  exports: [IsRef, IsPrismaModel],
})
export class ValidatorsModule {}
