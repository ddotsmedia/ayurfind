import type { AppConfig } from '@ayurfind/config';
import { authSchema, type Database } from '@ayurfind/db';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { betterAuth } from 'better-auth';

/** Email and password only. WP08 adds verified email, reset, staff second factor and lockout. */
export function createAuth(config: AppConfig, db: Database) {
  return betterAuth({
    baseURL: config.API_URL,
    basePath: '/v1/auth',
    secret: config.AUTH_SECRET,
    trustedOrigins: [config.WEB_URL],
    telemetry: { enabled: false },
    database: drizzleAdapter(db, { provider: 'pg', schema: authSchema }),
    // The database creates UUIDv7 IDs.
    advanced: { database: { generateId: false } },
    emailAndPassword: {
      enabled: true,
      disableSignUp: !config.AUTH_SIGNUP_ENABLED,
      minPasswordLength: 12,
    },
  });
}
