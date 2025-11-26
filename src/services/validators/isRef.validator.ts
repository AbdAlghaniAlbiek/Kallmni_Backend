import { PrismaService } from '@/services/prisma/prisma.service';
import { PrismaModels } from '@/services/prisma/prisma-models.type';
import { ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

interface IsRefValidationArguments extends ValidationArguments {
  constraints: [PrismaModels, any];
}

@ValidatorConstraint({ name: 'isRef', async: true })
@Injectable()
export class IsRef implements ValidatorConstraintInterface {
  constructor(private prisma: PrismaService) {}

  public async validate(
    value: number | Array<number>,
    args: IsRefValidationArguments,
  ) {
    if (value === undefined) return true;

    // check if valid ids
    // if (Array.isArray(value)) {
    //   for (const v of value) {
    //     if (!Number.isInteger(v)) return false;
    //   }
    // } else {
    //   if (!Number.isInteger(value)) return false;
    // }

    // no constraints
    if (args.constraints === undefined) {
      return true;
    }

    let [entityName, where] = args.constraints;
    const entity = this.prisma.getEntity(entityName) as any;

    if (!where) where = {};
    where = {
      // isActive: true,
      ...where,
    };

    if (Array.isArray(value)) {
      for (const v of value) {
        const result = await entity.findFirst({
          where: {
            id: Number.parseInt(v.toString()),
            ...where,
          },
        });

        if (!result) return false;
      }
      return true;
    } else {
      const result = await entity.findFirst({
        where: {
          id: Number.parseInt(value.toString()),
          ...where,
        },
      });

      if (!result) return false;
      return true;
    }
  }

  public defaultMessage(args: ValidationArguments) {
    return `invalid ${args.property} value`;
  }
}
