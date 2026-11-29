import { Inject, Injectable } from '@nestjs/common';
import arcjet, { type ArcjetNode } from '@arcjet/node';
import type { Request } from 'express';
import { ARCJET_OPTIONS, type ArcjetModuleOptions } from './arcjet.options.js';

@Injectable()
export class ArcjetService {
  private readonly client: ArcjetNode<{}>;

  constructor(@Inject(ARCJET_OPTIONS) options: ArcjetModuleOptions) {
    const { isGlobal: _isGlobal, ...clientOptions } = options;
    const key = clientOptions.key?.trim();
    if (!key?.startsWith('ajkey_')) {
      throw new Error(
        'Set ARCJET_KEY to an Arcjet actor key before starting the app',
      );
    }

    this.client = arcjet({
      ...clientOptions,
      key,
    });
  }

  protect(request: Request) {
    return this.client.protect(request);
  }
}
