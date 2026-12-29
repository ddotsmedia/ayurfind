import { step } from './run.ts';

// Lint and types read the built type files of other packages, so the build comes first.
const built = await step('build', 'turbo run build --output-logs=errors-only');
const results = built
  ? await Promise.all([
      step('format', 'prettier --check . --log-level warn'),
      step('lint', 'eslint . --max-warnings 0'),
      step('types', 'turbo run typecheck --output-logs=errors-only && tsc -p .'),
      step('unit tests', 'vitest run --project unit'),
    ])
  : [false];
if (results.includes(false)) process.exitCode = 1;
