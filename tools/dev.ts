import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { step } from './run.ts';

if (!existsSync('.env')) {
  console.error('No .env file. Copy .env.example to .env first.');
  process.exit(1);
}
process.loadEnvFile('.env');

const ready =
  (await step('services', 'docker compose up -d --wait')) &&
  (await step('build', 'turbo run build --filter=!@ayurfind/web --output-logs=errors-only')) &&
  (await step('database', 'pnpm db:migrate && pnpm db:seed'));
if (!ready) process.exit(1);

// Type checking rebuilds changed packages; Node and Next.js restart by themselves.
const projects = ['config', 'contracts', 'i18n', 'ui', 'db', 'server']
  .map((name) => `packages/${name}/tsconfig.build.json`)
  .concat('apps/api/tsconfig.build.json', 'apps/worker/tsconfig.build.json');
const children = [
  ...projects.map((project) => ['tsc', '-p', project, '--watch', '--preserveWatchOutput']),
  ['node', '--watch', 'apps/api/dist/main.js'],
  ['node', '--watch', 'apps/worker/dist/main.js'],
  ['pnpm', '--filter', '@ayurfind/web', 'dev'],
].map(([command = '', ...args]) => spawn(command, args, { stdio: 'inherit' }));

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    for (const child of children) child.kill(signal);
    // The worker waits for the cache when it closes, so it can hang if Docker stopped first.
    setTimeout(() => {
      for (const child of children) child.kill('SIGKILL');
      process.exit();
    }, 5_000).unref();
  });
}
