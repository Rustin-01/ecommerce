import { SetMetadata } from '@nestjs/common';

export const PERMMISIONS_KEY = 'permissions';
export const permissions = (...params: string[]) =>
  SetMetadata(PERMMISIONS_KEY, params);
