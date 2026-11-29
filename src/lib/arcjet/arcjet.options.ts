import type { ArcjetOptions, Primitive, Product } from '@arcjet/node';

export const ARCJET_OPTIONS = Symbol('ARCJET_OPTIONS');

export type ArcjetModuleOptions = ArcjetOptions<
  (Primitive | Product)[],
  readonly string[]
> & {
  isGlobal?: true;
};
