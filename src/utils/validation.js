import { HttpError } from './http.js';

export function readId(value) {
  if (!/^[1-9]\d*$/.test(value) || Number(value) > 4294967295) {
    throw new HttpError(400, 'ID inválido');
  }
  return Number(value);
}

export function readText(value, field, max, min = 1) {
  if (typeof value !== 'string') {
    throw new HttpError(400, field + ' deve ser texto');
  }

  const clean = value.trim();
  if (clean.length < min || clean.length > max) {
    throw new HttpError(400, field + ' tem tamanho inválido');
  }
  return clean;
}
