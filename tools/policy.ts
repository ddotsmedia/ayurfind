import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { step } from './run.ts';
import {
  checkImports,
  checkMigrations,
  checkNames,
  checkSecrets,
  type Change,
  type Finding,
} from './policy-rules.ts';

const git = (...args: string[]) =>
  execFileSync('git', args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });

// Pull requests compare with the main branch. CI checks out full history so it can find it.
function baseRef(): string {
  for (const ref of [process.env.BASE_REF, 'origin/main', 'main']) {
    if (!ref) continue;
    try {
      git('rev-parse', '--verify', '--quiet', ref);
      return ref;
    } catch {
      // Try the next name.
    }
  }
  throw new Error('No main branch to compare with. In CI, check out with fetch-depth 0.');
}

function changes(base: string): Change[] {
  const tracked = git('diff', '--name-status', '-M', base)
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [status = '', ...paths] = line.split('\t');
      return { status: status.charAt(0), path: paths.at(-1) ?? '' };
    });
  const added = git('ls-files', '--others', '--exclude-standard', '-z')
    .split('\0')
    .filter(Boolean)
    .map((path) => ({ status: 'A', path }));
  return [...tracked, ...added];
}

const base = baseRef();
const files = git('ls-files', '--cached', '--others', '--exclude-standard', '-z')
  .split('\0')
  .filter((file) => file && existsSync(file));

const findings: Finding[] = [];
for (const file of files) {
  const bytes = readFileSync(file);
  if (bytes.includes(0)) continue; // Binary files hold no readable rules.
  const text = bytes.toString('utf8');
  findings.push(
    ...checkSecrets(file, text),
    ...checkNames(file, text),
    ...checkImports(file, text),
  );
}
findings.push(...checkMigrations(changes(base), (path) => readFileSync(path, 'utf8')));

// Print each finding on its own line, so the failing rule is visible without other output.
for (const finding of findings) {
  console.log(`  ${finding.rule}  ${finding.file}: ${finding.message}`);
}
const rules = findings.length === 0;
console.log(`${rules ? 'ok  ' : 'FAIL'} rules (${files.length} files, base ${base})`);

const audit = await step('dependencies', 'pnpm audit --audit-level=high');
if (!rules || !audit) process.exitCode = 1;
