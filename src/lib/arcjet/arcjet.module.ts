import { Module } from '@nestjs/common';
import { ArcjetService } from './arcjet.service.js';

@Module({
  providers: [ArcjetService]
})
export class ArcjetModule {}
