import { BadRequestException } from '@nestjs/common';
import type { ValidationError } from 'class-validator';

/**
 * DTO doğrulama hatalarını i18n key'ine çevirir — DTO dekoratörlerine dokunmadan.
 * class-validator'ın constraint adı (isEmail, min, isMongoId...) `validation.<ad>`
 * key'ine eşlenir; gerçek çeviriyi AllExceptionsFilter yapar. Bilinmeyen constraint
 * `validation.invalid`'e düşer.
 */
const KNOWN_CONSTRAINTS = new Set([
  'isNotEmpty',
  'isString',
  'isIn',
  'isEnum',
  'isEmail',
  'isMongoId',
  'isInt',
  'isNumber',
  'isArray',
  'isBoolean',
  'isUrl',
  'isWebhookUrl',
  'min',
  'max',
  'minLength',
  'maxLength',
  'isDateString',
  'isIso8601',
]);

function firstConstraint(errors: ValidationError[]): string | undefined {
  for (const err of errors) {
    if (err.constraints) {
      const name = Object.keys(err.constraints)[0];
      if (name) return name;
    }
    if (err.children?.length) {
      const nested = firstConstraint(err.children);
      if (nested) return nested;
    }
  }
  return undefined;
}

export function i18nValidationExceptionFactory(errors: ValidationError[]): BadRequestException {
  const name = firstConstraint(errors);
  const key = name && KNOWN_CONSTRAINTS.has(name) ? `validation.${name}` : 'validation.invalid';
  return new BadRequestException(key);
}
