import type { AppConfig } from '@ayurfind/config';
import { BullModule } from '@nestjs/bullmq';
import { Module, type DynamicModule, type INestApplicationContext } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { CoreModule } from './core/core.module.js';
import { HeartbeatProcessor, HeartbeatSchedule, SYSTEM_QUEUE } from './modules/system/heartbeat.js';

@Module({})
export class WorkerModule {
  static register(config: AppConfig): DynamicModule {
    return {
      module: WorkerModule,
      imports: [
        CoreModule.register(config),
        // Workers wait on the connection for as long as it takes, unlike API requests.
        BullModule.forRoot({ connection: { url: config.VALKEY_URL, maxRetriesPerRequest: null } }),
        BullModule.registerQueue({ name: SYSTEM_QUEUE }),
      ],
      providers: [HeartbeatProcessor, HeartbeatSchedule],
    };
  }
}

export async function createWorker(config: AppConfig): Promise<INestApplicationContext> {
  const app = await NestFactory.createApplicationContext(WorkerModule.register(config), {
    logger: ['error', 'warn'],
  });
  app.enableShutdownHooks();
  return app;
}
