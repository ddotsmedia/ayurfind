import { z } from 'zod';

const flag = z.enum(['true', 'false']).transform((value) => value === 'true');

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('production'),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  VALKEY_URL: z.url({ protocol: /^rediss?$/ }),
  API_HOST: z.string().default('0.0.0.0'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  API_URL: z.url({ protocol: /^https?$/ }),
  WEB_URL: z.url({ protocol: /^https?$/ }),
  AUTH_SECRET: z.string().min(32),
  AUTH_SIGNUP_ENABLED: flag.default(false),
});

export type AppConfig = z.output<typeof schema>;

/** Reads settings once at start. Error text names the setting but never shows its value. */
export function loadConfig(env: Record<string, string | undefined> = process.env): AppConfig {
  const result = schema.safeParse(env);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
    throw new Error(`Invalid settings. ${problems.join('; ')}`);
  }
  return result.data;
}
