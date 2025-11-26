import { isNumber } from 'class-validator';

export const ValidateConstraintsArray = [
  'isString',
  'isNumber',
  'isDate',
  'isObject',
  'isBoolean',
];

export type ValidateConstraints =
  | 'isString'
  | 'isNumber'
  | 'min'
  | 'max'
  | 'isPositive'
  | 'isNotEmpty'
  | 'minLength'
  | 'maxLength'
  | 'isDate'
  | 'minDate'
  | 'maxDate'
  | 'isObject'
  | 'isNotEmptyObject'
  | 'isBoolean'
  | 'isArray'
  | 'array_isNumber'
  | 'array_isString'
  | 'array_isDate'
  | 'array_isBoolean'
  | 'array_isObject'
  | 'array_notEmpty'
  | 'isRef';
