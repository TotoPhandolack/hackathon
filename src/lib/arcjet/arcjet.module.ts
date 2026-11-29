import { Global, Module, type DynamicModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ArcjetGuard } from '../../common/guards/arcjet.guard.js';
import { ArcjetService } from './arcjet.service.js';
import { ARCJET_OPTIONS, type ArcjetModuleOptions } from './arcjet.options.js';

@Global()
@Module({})
export class ArcjetModule {
  static forRoot(options: ArcjetModuleOptions): DynamicModule {
    return {
      module: ArcjetModule,
      providers: [
        { provide: ARCJET_OPTIONS, useValue: options },
        ArcjetService,
        { provide: APP_GUARD, useClass: ArcjetGuard },
      ],
      exports: [ArcjetService],
    };
  }
}
