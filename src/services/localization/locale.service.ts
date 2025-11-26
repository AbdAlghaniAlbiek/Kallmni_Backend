import {
  Direction,
  DirectionType,
  Locale,
  LocaleCap,
  LocaleCapitalizeType,
  LocaleType,
} from '@/helpers/dto/localField.dto';
import { Global, Inject, Injectable } from '@nestjs/common';
import { I18nService, TranslateOptions } from 'nestjs-i18n';
import { TranslationKey } from './locale.helper';

@Global()
@Injectable()
export class LocaleService {
  public lang: Locale;
  public langCap: LocaleCap; // Capitalized lang
  public direction: Direction;

  constructor(private readonly i18nService: I18nService) {
    this.initLanguage();
  }

  initLanguage(language?: Locale) {
    const lang = language;

    if (!lang) {
      this.setDefaultLanguage();
      return;
    }

    if (lang === LocaleType.En) {
      this.setLanguage(LocaleType.En, this.direction);
    } else if (lang === LocaleType.Ar) {
      this.setLanguage(LocaleType.Ar, DirectionType.RTL);
    }
  }

  setDefaultLanguage() {
    this.setLanguage(LocaleType.En, DirectionType.LTR);
  }

  setLanguage(lang: Locale, direction: Direction) {
    this.lang = lang;
    this.direction = direction;
    this.langCap = (lang.charAt(0).toUpperCase() + lang.charAt(1)) as LocaleCap;
  }

  translate(key: string, inputOptions?: TranslateOptions): string {
    const options = inputOptions || {};
    if (inputOptions?.lang) options.lang = inputOptions.lang;
    else options.lang = this.lang;
    return this.i18nService.t(key, options);
  }

  t(key: TranslationKey, options?: TranslateOptions): string {
    return this.translate(key, options);
  }

  langCapitalize() {
    return (
      this.lang.charAt(0).toUpperCase() + this.lang.charAt(1).toUpperCase()
    );
  }
}
