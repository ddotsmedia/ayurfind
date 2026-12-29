import type { AppConfig } from '@ayurfind/config';
import type { Database } from '@ayurfind/db';
import { Module } from '@nestjs/common';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { CONFIG, DATABASE } from '../../core/tokens.js';
import { createAuth } from './auth.js';
import { MeController } from './me.controller.js';

/** AuthModule also adds a guard to every route: no session, no access, unless a route opts out. */
@Module({
  imports: [
    AuthModule.forRootAsync({
      inject: [CONFIG, DATABASE],
      useFactory: (config: AppConfig, db: Database) => ({
        auth: createAuth(config, db),
        bodyParser: { json: { limit: '100kb' }, urlencoded: { enabled: false } },
      }),
    }),
  ],
  controllers: [MeController],
})
export class AccountsModule {}
