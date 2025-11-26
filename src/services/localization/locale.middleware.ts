import { Injectable, NestMiddleware } from '@nestjs/common';

import { LocaleService } from './locale.service';
import { Request, Response } from 'express';
import { Locale, LocaleType } from '@/helpers/dto/localField.dto';

@Injectable()
export class LocaleMiddleware implements NestMiddleware {
  constructor(private readonly localeService: LocaleService) {}

  use(req: Request, res: Response, next: () => void) {
    const lang =
      (req.headers['accept-language'] as Locale) ??
      (req.query as { lang: Locale }).lang;

    if (
      Object.values(LocaleType)
        .map((localTypeItem) => localTypeItem.toLocaleLowerCase())
        .includes(lang)
    ) {
      this.localeService.initLanguage(lang);
    } else {
      this.localeService.initLanguage();
    }
    next();
  }
}
