import { ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaModels } from '../prisma/prisma-models.type';
import { getPrismaModels } from '../prisma/prisma.helper';

// const allowedPrismaModels: PrismaModels[] = ['user'];

interface IsPrismaModelValidationArguments extends ValidationArguments {
  constraints: PrismaModels[];
}

@ValidatorConstraint({ name: 'isPrismaModel', async: true })
@Injectable()
export class IsPrismaModel implements ValidatorConstraintInterface {
  public validate(value: string, args: IsPrismaModelValidationArguments) {
    const models = getPrismaModels();

    const isValueNotMatchPrismaModels = models.every(
      (prisModel) => prisModel !== value,
    );
    if (isValueNotMatchPrismaModels) return false;

    return models.some((prisModel) => args.constraints.includes(prisModel));
  }

  public defaultMessage(args: ValidationArguments) {
    return `invalid ${args.value} value`;
  }
}
