import { step } from './run.ts';

// A separate copy of the services on other ports, removed afterwards. Local data is not touched.
const env = {
  POSTGRES_PORT: '55432',
  VALKEY_PORT: '56379',
  STORAGE_PORT: '59000',
  NODE_ENV: 'test',
  DATABASE_URL: 'postgres://ayurfind:ayurfind-local@127.0.0.1:55432/ayurfind',
  VALKEY_URL: 'redis://127.0.0.1:56379',
  API_HOST: '127.0.0.1',
  API_PORT: '54000',
  API_URL: 'http://127.0.0.1:54000',
  WEB_URL: 'http://127.0.0.1:53000',
  AUTH_SECRET: 'e2e-only-secret-e2e-only-secret-e2e',
};
const compose = 'docker compose -p ayurfind-e2e';

let ok: boolean;
try {
  const [services, build] = await Promise.all([
    step('services', `${compose} up -d --wait`, env),
    step('build', 'turbo run build --output-logs=errors-only'),
  ]);
  ok =
    services &&
    build &&
    (await step('database', 'pnpm db:migrate && pnpm db:seed', env)) &&
    (await step('browser tests', 'pnpm --filter @ayurfind/e2e test', env));
} finally {
  await step('clean up', `${compose} down --volumes`, env);
}
if (!ok) process.exitCode = 1;
