import type { Database } from '@ayurfind/db';
import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { sql } from 'drizzle-orm';
import type { Redis } from 'ioredis';
import { DATABASE, VALKEY } from '../../core/tokens.js';
import { HEARTBEAT_KEY } from './heartbeat.js';

@Controller('health')
@AllowAnonymous()
export class HealthController {
  constructor(
    @Inject(DATABASE) private readonly db: Database,
    @Inject(VALKEY) private readonly valkey: Redis,
  ) {}

  @Get('live')
  live() {
    return { status: 'ok' };
  }

  /** The worker is reported but does not fail the check: pages still work without it. */
  @Get('ready')
  async ready() {
    const [database, cache] = await Promise.allSettled([
      this.db.execute(sql`select 1`),
      this.valkey.exists(HEARTBEAT_KEY),
    ]);
    const parts = {
      database: database.status === 'fulfilled',
      cache: cache.status === 'fulfilled',
      worker: cache.status === 'fulfilled' && cache.value === 1,
    };
    if (!parts.database || !parts.cache) throw new ServiceUnavailableException(parts);
    return parts;
  }
}
