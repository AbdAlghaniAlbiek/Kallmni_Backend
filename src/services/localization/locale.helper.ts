import validation from '../../helpers/i18n/en/validation.json';

export type TranslationKey = `validation.${keyof typeof validation}`;

export function langCapitalize(lang: string) {
  return this.lang.charAt(0).toUpperCase() + this.lang.charAt(1).toUpperCase();
}

export type ValidationTranslationKey = keyof typeof validation;

export const validationMessage = (
  key: ValidationTranslationKey,
  options?: {
    constraints?: number;
  },
) => {
  let message = `$property.${key}`;

  if (options?.constraints) {
    for (let i = 0; i < options.constraints; i++) {
      message += `,$constraint${i + 1}`;
    }
  }

  return message;
};
