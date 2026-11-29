import {
  ForbiddenException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { ArcjetService } from '../../lib/arcjet/arcjet.service.js';

@Injectable()
export class ArcjetGuard implements CanActivate {
  private readonly logger = new Logger(ArcjetGuard.name);

  constructor(@Inject(ArcjetService) private readonly arcjet: ArcjetService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') return true;

    const http = context.switchToHttp();
    const decision = await this.arcjet.protect(http.getRequest<Request>());

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        http
          .getResponse<Response>()
          .setHeader(
            'Retry-After',
            Math.max(1, Math.ceil(decision.reason.reset)),
          );
        throw new HttpException(
          'Too many requests',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
      throw new ForbiddenException('Request blocked');
    }

    if (decision.isErrored()) {
      // Keep the API available during an Arcjet outage; never log request data.
      this.logger.warn(
        `Arcjet check failed; allowing request (${decision.id})`,
      );
    }

    return true;
  }
}
