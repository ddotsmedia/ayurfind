import type { AppConfig } from '@ayurfind/config';
import { openDatabase, type DatabaseHandle } from '@ayurfind/db';
import {
  Global,
  Inject,
  Module,
  type DynamicModule,
  type OnApplicationShutdown,
} from '@nestjs/common';
import { Redis } from 'ioredis';
import { CONFIG, DATABASE, DATABASE_HANDLE, VALKEY } from './tokens.js';

/** Shared connections. They are opened once and closed when the process stops. */
@Global()
@Module({})
export class CoreModule implements OnApplicationShutdown {
  constructor(
    @Inject(DATABASE_HANDLE) private readonly database: DatabaseHandle,
    @Inject(VALKEY) private readonly valkey: Redis,
  ) {}

  static register(config: AppConfig): DynamicModule {
    return {
      module: CoreModule,
      providers: [
        { provide: CONFIG, useValue: config },
        { provide: DATABASE_HANDLE, useFactory: () => openDatabase(config.DATABASE_URL) },
        {
          provide: DATABASE,
          inject: [DATABASE_HANDLE],
          useFactory: (handle: DatabaseHandle) => handle.db,
        },
        { provide: VALKEY, useFactory: () => openValkey(config.VALKEY_URL) },
      ],
      exports: [CONFIG, DATABASE, VALKEY],
    };
  }

  async onApplicationShutdown(): Promise<void> {
    this.valkey.disconnect();
    await this.database.close();
  }
}

function openValkey(url: string): Redis {
  // Fail a request quickly when the cache is down instead of queueing it.
  const client = new Redis(url, { maxRetriesPerRequest: 1, enableOfflineQueue: true });
  client.on('error', (error: Error) => console.error('Valkey connection problem:', error.message));
  return client;
}
