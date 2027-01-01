import { posix } from 'node:path';

export interface Finding {
  file: string;
  rule: string;
  message: string;
}

/** One changed file as git reports it: A added, M modified, D deleted, R renamed. */
export interface Change {
  status: string;
  path: string;
}

// The rule files hold the patterns themselves, so they are not scanned.
const RULE_FILES = ['tools/policy-rules.ts', 'tools/policy-rules.test.ts'];

const SECRETS: [rule: string, pattern: RegExp][] = [
  ['secret-aws-key', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['secret-private-key', /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY/],
  [
    'secret-value',
    /(?:secret|token|password|api[_-]?key)["']?\s*[:=]\s*["']?([A-Za-z0-9+/_-]{16,})/i,
  ],
];
// Values that are clearly for local use or tests. Any other long value counts as a real secret.
const PLACEHOLDER = /local|e2e-only|change-me|example|placeholder/i;

const DOMAIN = /\bayurconnect\.[a-z]{2,}/i;
const NAME = /ayurconnect/i;

interface Boundary {
  scope: RegExp;
  forbid: string[];
  why: string;
}

const BOUNDARIES: Boundary[] = [
  {
    scope: /^apps\/web\//,
    forbid: ['@ayurfind/db', '@ayurfind/server', 'drizzle-orm', 'pg', 'ioredis', 'bullmq'],
    why: 'the site calls the API and never opens the database or the job queue',
  },
  {
    scope: /^apps\/(api|worker)\//,
    forbid: ['@ayurfind/db', 'drizzle-orm', 'pg'],
    why: 'start files use the server package, not the database directly',
  },
  {
    scope: /^packages\/(contracts|ui|i18n)\//,
    forbid: [
      '@ayurfind/db',
      '@ayurfind/server',
      'drizzle-orm',
      'pg',
      'ioredis',
      'bullmq',
      '@nestjs/',
    ],
    why: 'shared packages hold no server code',
  },
];

const MODULE = /^packages\/server\/src\/modules\/([^/]+)\//;
const DESTRUCTIVE: RegExp[] = [
  /\bDROP\s+(?:COLUMN|TABLE|SCHEMA|DATABASE|TYPE)\b/i,
  /\bRENAME\b/i,
  /\bTRUNCATE\b/i,
  /\bSET\s+DATA\s+TYPE\b/i,
  /\bDELETE\s+FROM\b/i,
];
const MIGRATION = /^packages\/db\/migrations\/[^/]+\.sql$/;

/** Finds keys and private keys. Lines with an obvious placeholder value are allowed. */
export function checkSecrets(file: string, text: string): Finding[] {
  if (RULE_FILES.includes(file)) return [];
  const findings: Finding[] = [];
  for (const [rule, pattern] of SECRETS) {
    for (const match of text.matchAll(new RegExp(pattern.source, `${pattern.flags}g`))) {
      if (rule === 'secret-value') {
        // Real keys mix letters and digits. Names such as "password" or "tokenExpiresAt" do not.
        const value = match[1] ?? '';
        if (!/\d/.test(value) || !/[a-z]/i.test(value) || PLACEHOLDER.test(value)) continue;
      }
      findings.push({ file, rule, message: 'looks like a real secret; secrets never go in code' });
      break;
    }
  }
  return findings;
}

/** Blocks AyurConnect's domain anywhere, and its name in code (docs may name it). */
export function checkNames(file: string, text: string): Finding[] {
  if (RULE_FILES.includes(file)) return [];
  const findings: Finding[] = [];
  if (DOMAIN.test(text)) {
    findings.push({
      file,
      rule: 'ayurconnect-domain',
      message: 'AyurConnect domain is not allowed',
    });
  }
  const isDoc = file.startsWith('docs/') || file.endsWith('.md');
  if (!isDoc && NAME.test(text)) {
    findings.push({
      file,
      rule: 'ayurconnect-name',
      message: 'AyurConnect name is not allowed in code',
    });
  }
  return findings;
}

function importSpecifiers(source: string): string[] {
  const pattern =
    /(?:import|export)\s[^'"`;]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]|require\(\s*['"]([^'"]+)['"]\s*\)/g;
  return [...source.matchAll(pattern)].map((m) => (m[1] ?? m[2] ?? m[3] ?? m[4]) as string);
}

/** Enforces which packages each folder may import, and keeps server modules apart. */
export function checkImports(file: string, source: string): Finding[] {
  if (!/\.m?[jt]sx?$/.test(file) || RULE_FILES.includes(file)) return [];
  const findings: Finding[] = [];
  for (const spec of importSpecifiers(source)) {
    for (const boundary of BOUNDARIES) {
      if (!boundary.scope.test(file)) continue;
      const hit = boundary.forbid.some((name) =>
        name.endsWith('/') ? spec.startsWith(name) : spec === name || spec.startsWith(`${name}/`),
      );
      if (hit) {
        findings.push({
          file,
          rule: 'forbidden-import',
          message: `imports ${spec}: ${boundary.why}`,
        });
      }
    }
    const here = MODULE.exec(file);
    if (here && spec.startsWith('.')) {
      const there = MODULE.exec(posix.normalize(posix.join(posix.dirname(file), spec)));
      if (there && there[1] !== here[1]) {
        findings.push({
          file,
          rule: 'module-boundary',
          message: `reaches into module ${there[1]} directly; use its index file`,
        });
      }
    }
  }
  return findings;
}

/** Blocks edits to merged migrations and destructive changes in new ones. */
export function checkMigrations(changes: Change[], sqlOf: (path: string) => string): Finding[] {
  const findings: Finding[] = [];
  for (const change of changes) {
    if (!MIGRATION.test(change.path)) continue;
    if (change.status !== 'A') {
      findings.push({
        file: change.path,
        rule: 'migration-edited',
        message: 'merged migrations are never edited, renamed or removed; add a new one',
      });
      continue;
    }
    // Removing a column or table is allowed only in a file named "retire", added in a later release.
    if (/retire/i.test(change.path)) continue;
    const sql = sqlOf(change.path);
    for (const pattern of DESTRUCTIVE) {
      if (pattern.test(sql)) {
        findings.push({
          file: change.path,
          rule: 'migration-destructive',
          message: `matches ${pattern.source}; add the new shape first, remove the old one later (CLAUDE.md)`,
        });
        break;
      }
    }
  }
  return findings;
}
