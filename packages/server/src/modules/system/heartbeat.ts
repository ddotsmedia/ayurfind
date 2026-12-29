import { InjectQueue, Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject, Injectable, type OnApplicationBootstrap } from '@nestjs/common';
import type { Queue } from 'bullmq';
import type { Redis } from 'ioredis';
import { VALKEY } from '../../core/tokens.js';

export const SYSTEM_QUEUE = 'system';
export const HEARTBEAT_KEY = 'worker:heartbeat';
const EVERY_MS = 15_000;

/** Proves the whole job path works: schedule, queue, worker and cache. */
@Processor(SYSTEM_QUEUE)
export class HeartbeatProcessor extends WorkerHost {
  constructor(@Inject(VALKEY) private readonly valkey: Redis) {
    super();
  }

  async process(): Promise<void> {
    await this.valkey.set(HEARTBEAT_KEY, new Date().toISOString(), 'PX', EVERY_MS * 3);
  }
}

@Injectable()
export class HeartbeatSchedule implements OnApplicationBootstrap {
  constructor(@InjectQueue(SYSTEM_QUEUE) private readonly queue: Queue) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.queue.upsertJobScheduler(
      'heartbeat',
      { every: EVERY_MS },
      { opts: { removeOnComplete: 10, removeOnFail: 100 } },
    );
  }
}
