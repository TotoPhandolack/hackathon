import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ArcjetGuard } from '../../common/guards/arcjet.guard.js';
import { ArcjetService } from './arcjet.service.js';

@Global()
@Module({
  providers: [ArcjetService, { provide: APP_GUARD, useClass: ArcjetGuard }],
  exports: [ArcjetService],
})
export class ArcjetModule {}
