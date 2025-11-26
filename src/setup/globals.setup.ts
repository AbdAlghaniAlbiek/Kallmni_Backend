import { SocketIOAdapter } from '@/helpers/adapters/websockets.adapter';
import {
  ValidateConstraints,
  ValidateConstraintsArray,
} from '@/helpers/dto/validation.dto';
import { discoverNumbersInMagicString } from '@/helpers/shared/string-operations.dto';
import { LocaleService } from '@/services/localization/locale.service';
import {
  ConsoleLogger,
  HttpCode,
  HttpStatus,
  INestApplication,
  RequestMethod,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationError } from 'class-validator';
import { existsSync, mkdirSync } from 'fs';
import { I18nValidationExceptionFilter, I18nValidationPipe } from 'nestjs-i18n';
// import { I18nValidationExceptionFilter, I18nValidationPipe } from 'nestjs-i18n';
import path, { join } from 'path';
import { HttpExceptionFilter } from 'src/helpers/errors/exceptionFilter.error';

export function globalSetup(app: INestApplication) {
  app.setGlobalPrefix('api', {
    exclude: [{ method: RequestMethod.GET, path: 'health-check' }],
  });

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  app.useGlobalPipes(
    // new ValidationPipe({
    //   transform: true,
    //   whitelist: true,
    //   forbidNonWhitelisted: true,
    //   forbidUnknownValues: true,
    // }),

    new I18nValidationPipe({
      transform: true,
      // whitelist: true,
      forbidNonWhitelisted: true,
      forbidUnknownValues: true,
    }),
  );

  app.useGlobalFilters(
    new HttpExceptionFilter(),
    new I18nValidationExceptionFilter({
      detailedErrors: true,
      responseBodyFormatter(host, exc, formattedErrors) {
        const translate = app.get(LocaleService);
        const request = host.switchToHttp().getRequest<Request>();
        const errorName = exc.name;

        const inputValidationHelper = (
          prop: ValidationError,
          isArrayOfObjects: boolean,
          propName: string,
        ) => {
          const tempMessageAccumulator = [] as any;

          // console.log(prop);
          let keys: string[];
          let values: string[];

          if (isArrayOfObjects) {
            keys = Object.keys(prop!.children![0].constraints!) as string[];
            values = Object.values(prop!.children![0].constraints!) as string[];
          } else {
            keys = Object.keys(prop.constraints!) as string[];
            values = Object.values(prop.constraints!) as string[];
          }

          for (let i = 0; i < keys.length; i++) {
            tempMessageAccumulator.push(
              `${translate.t(`validation.${keys[i]}` as any, {
                args: {
                  property: propName,
                  value: prop.value,
                  expectedValue: discoverNumbersInMagicString(values[i]),
                  sameText: values[i],
                },
              })} | ${propName}`,
            );

            if ((keys[i] as ValidateConstraints) === 'isArray') {
              keys.forEach((constraint) => {
                if (ValidateConstraintsArray.includes(constraint)) {
                  tempMessageAccumulator.push(
                    `${
                      // eslint-disable-next-line @typescript-eslint/no-base-to-string
                      (this.translate.t(
                        `validation.array_${constraint}` as any,
                      ),
                      {
                        property: propName,
                      })
                    } | ${propName}`,
                  );
                }
              });
            }
          }

          return tempMessageAccumulator;
        };

        const messageAccumulator = [] as any;
        const exceptionMessage = formattedErrors as any;

        exceptionMessage.map((prop: ValidationError) => {
          // in case that if property is actually array of objects
          if (!prop.constraints && Array.isArray(prop.children)) {
            const temp: any[] = [];

            prop.children.forEach((subProp: ValidationError) => {
              if (subProp?.children!.length > 0) {
                temp.push(
                  ...inputValidationHelper(
                    subProp,
                    true,
                    subProp.children![0].property,
                  ),
                );
              } else {
                temp.push(
                  ...inputValidationHelper(subProp, false, subProp.property),
                );
              }
            });
            messageAccumulator.push({ [prop.property]: temp });
          } else {
            messageAccumulator.push(
              ...inputValidationHelper(prop, false, prop.property),
            );
          }
        });

        const errorResponse = {
          message: messageAccumulator,
          errorName,
          timestamp: new Date().toISOString(),
          path: request.url,
        };

        return errorResponse;
      },
    }),
  );

  app.useWebSocketAdapter(new SocketIOAdapter(app, app.get(ConfigService)));

  const uploadFolderExists = existsSync(join(process.cwd(), 'upload'));
  if (!uploadFolderExists) {
    mkdirSync(join(process.cwd(), 'upload'));
  }
}
