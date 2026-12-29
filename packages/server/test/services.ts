import { loadConfig, type AppConfig } from '@ayurfind/config';
import { migrateDatabase, openDatabase } from '@ayurfind/db';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { GenericContainer, Wait } from 'testcontainers';

/** Starts a throwaway database and cache with the same images as docker-compose.yml. */
export async function startServices(): Promise<{ config: AppConfig; stop: () => Promise<void> }> {
  const [postgres, valkey] = await Promise.all([
    new PostgreSqlContainer('postgis/postgis:18-3.6').start(),
    new GenericContainer('valkey/valkey:9.0')
      .withCommand(['valkey-server', '--maxmemory-policy', 'noeviction'])
      .withExposedPorts(6379)
      .withWaitStrategy(Wait.forLogMessage(/Ready to accept connections/))
      .start(),
  ]);
  const config = loadConfig({
    NODE_ENV: 'test',
    DATABASE_URL: postgres.getConnectionUri(),
    VALKEY_URL: `redis://${valkey.getHost()}:${valkey.getMappedPort(6379)}`,
    API_URL: 'http://localhost:4000',
    WEB_URL: 'http://localhost:3000',
    AUTH_SECRET: 'test-only-secret-test-only-secret',
    AUTH_SIGNUP_ENABLED: 'true',
  });
  const { db, close } = openDatabase(config.DATABASE_URL);
  await migrateDatabase(db);
  await close();
  return {
    config,
    stop: async () => {
      await Promise.all([postgres.stop(), valkey.stop()]);
    },
  };
}
