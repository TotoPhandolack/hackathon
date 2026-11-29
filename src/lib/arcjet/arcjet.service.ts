import { Injectable } from '@nestjs/common';
import arcjet, {
  detectBot,
  shield,
  slidingWindow,
  type ArcjetNode,
} from '@arcjet/node';
import type { Request } from 'express';

@Injectable()
export class ArcjetService {
  private readonly client: ArcjetNode<{}>;

  constructor() {
    const key = process.env.ARCJET_KEY?.trim();
    if (!key?.startsWith('ajkey_')) {
      throw new Error(
        'Set ARCJET_KEY to an Arcjet actor key before starting the app',
      );
    }

    this.client = arcjet({
      key,
      characteristics: ['ip.src'],
      proxies: (process.env.ARCJET_TRUSTED_PROXIES ?? '')
        .split(',')
        .map((proxy) => proxy.trim())
        .filter(Boolean),
      rules: [
        shield({ mode: 'LIVE' }),
        detectBot({ mode: 'LIVE', allow: [] }),
        slidingWindow({ mode: 'LIVE', interval: '1m', max: 60 }),
      ],
    });
  }

  protect(request: Request) {
    return this.client.protect(request);
  }
}
