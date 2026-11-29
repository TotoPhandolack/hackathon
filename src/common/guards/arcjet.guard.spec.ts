import {
  ArcjetAllowDecision,
  ArcjetDenyDecision,
  ArcjetErrorDecision,
  ArcjetErrorReason,
  ArcjetRateLimitReason,
  ArcjetReason,
} from '@arcjet/node';
import { Controller, Get, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { ArcjetModule } from '../../lib/arcjet/arcjet.module.js';
import { ArcjetService } from '../../lib/arcjet/arcjet.service.js';

@Controller()
class ProbeController {
  @Get(['/', '/another-route'])
  index() {
    return 'handler reached';
  }
}

describe('Arcjet global guard', () => {
  let app: INestApplication;
  const protect = vi.fn<ArcjetService['protect']>();

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [ArcjetModule.forRoot({ key: 'ajkey_test', rules: [] })],
      controllers: [ProbeController],
    })
      .overrideProvider(ArcjetService)
      .useValue({ protect })
      .compile();

    app = module.createNestApplication({ logger: false });
    await app.init();
  });

  beforeEach(() => protect.mockReset());
  afterAll(async () => app?.close());

  it('protects every route once and allows accepted requests through', async () => {
    protect.mockResolvedValue(
      new ArcjetAllowDecision({
        ttl: 0,
        results: [],
        reason: new ArcjetReason(),
      }),
    );

    for (const path of ['/', '/another-route']) {
      await request(app.getHttpServer())
        .get(path)
        .expect(200, 'handler reached');
    }
    expect(protect).toHaveBeenCalledTimes(2);
    expect(protect.mock.calls[1][0].originalUrl).toBe('/another-route');
  });

  it('blocks denials from any rule before the handler executes', async () => {
    protect.mockResolvedValue(
      new ArcjetDenyDecision({
        ttl: 60,
        results: [],
        reason: new ArcjetReason(),
      }),
    );

    const response = await request(app.getHttpServer()).get('/').expect(403);
    expect(response.body.message).toBe('Request blocked');
  });

  it('returns 429 and a Retry-After header for rate limit denials', async () => {
    protect.mockResolvedValue(
      new ArcjetDenyDecision({
        ttl: 30,
        results: [],
        reason: new ArcjetRateLimitReason({
          max: 60,
          remaining: 0,
          reset: 29.5,
          window: 60,
        }),
      }),
    );

    await request(app.getHttpServer())
      .get('/')
      .expect(429)
      .expect('Retry-After', '30');
  });

  it('keeps the API available when Arcjet returns an error decision', async () => {
    protect.mockResolvedValue(
      new ArcjetErrorDecision({
        ttl: 0,
        results: [],
        reason: new ArcjetErrorReason('Decision service unavailable'),
      }),
    );

    await request(app.getHttpServer()).get('/').expect(200, 'handler reached');
  });
});
