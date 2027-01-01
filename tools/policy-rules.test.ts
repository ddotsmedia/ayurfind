import { describe, expect, it } from 'vitest';
import { checkImports, checkMigrations, checkNames, checkSecrets } from './policy-rules.ts';

// Test values are built from parts so this file does not trip its own rules.
const AWS_EXAMPLE = ['AKIA', 'IOSFODNN7EXAMPLE'].join('');
const domain = ['ayurconnect', 'com'].join('.');

describe('secrets', () => {
  it('blocks an AWS-style key', () => {
    expect(checkSecrets('apps/api/src/x.ts', `const key = "${AWS_EXAMPLE}";`)).toHaveLength(1);
  });

  it('blocks a long real-looking password', () => {
    const line = `DB_PASSWORD="${['q8', 'Lr2x', 'vZ0m', 'T9ws', 'Yb4k'].join('')}"`;
    expect(checkSecrets('apps/api/src/x.ts', line)).toHaveLength(1);
  });

  it('allows the local placeholder values in settings examples', () => {
    expect(
      checkSecrets('.env.example', 'AUTH_SECRET=local-only-secret-change-me-0123456789'),
    ).toEqual([]);
  });
});

describe('names', () => {
  it('blocks the AyurConnect domain anywhere', () => {
    expect(checkNames('docs/notes.md', `see https://${domain}`)).toHaveLength(1);
  });

  it('blocks the AyurConnect name in code', () => {
    expect(checkNames('apps/web/src/a.tsx', 'const site = "AyurConnect";')).toHaveLength(1);
  });

  it('allows the name in documentation', () => {
    expect(checkNames('CLAUDE.md', 'ayurfind is separate from AyurConnect.')).toEqual([]);
  });
});

describe('imports', () => {
  it('blocks the site importing the database', () => {
    const source = "import { places } from '@ayurfind/db';";
    expect(checkImports('apps/web/src/app/page.tsx', source)).toHaveLength(1);
  });

  it('allows the site importing shared contracts', () => {
    const source = "import { schema } from '@ayurfind/contracts';";
    expect(checkImports('apps/web/src/app/page.tsx', source)).toEqual([]);
  });

  it('blocks a server module reaching into another module', () => {
    const source = "import { x } from '../billing/service.ts';";
    const findings = checkImports('packages/server/src/modules/places/a.ts', source);
    expect(findings.map((f) => f.rule)).toEqual(['module-boundary']);
  });

  it('allows a server module using its own folder', () => {
    const source = "import { x } from './service.ts';";
    expect(checkImports('packages/server/src/modules/places/a.ts', source)).toEqual([]);
  });
});

describe('migrations', () => {
  const sql = (text: string) => () => text;

  it('blocks a dropped column in a new migration', () => {
    const findings = checkMigrations(
      [{ status: 'A', path: 'packages/db/migrations/0002_drop.sql' }],
      sql('ALTER TABLE "place" DROP COLUMN "phone";'),
    );
    expect(findings.map((f) => f.rule)).toEqual(['migration-destructive']);
  });

  it('allows a removal in a file named retire', () => {
    const findings = checkMigrations(
      [{ status: 'A', path: 'packages/db/migrations/0009_retire_phone.sql' }],
      sql('ALTER TABLE "place" DROP COLUMN "phone";'),
    );
    expect(findings).toEqual([]);
  });

  it('blocks editing a merged migration', () => {
    const findings = checkMigrations(
      [{ status: 'M', path: 'packages/db/migrations/0001_first_tables.sql' }],
      sql(''),
    );
    expect(findings.map((f) => f.rule)).toEqual(['migration-edited']);
  });

  it('allows a new table', () => {
    const findings = checkMigrations(
      [{ status: 'A', path: 'packages/db/migrations/0002_places.sql' }],
      sql('CREATE TABLE "place" ("id" uuid PRIMARY KEY);'),
    );
    expect(findings).toEqual([]);
  });
});
