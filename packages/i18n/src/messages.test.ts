import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { locales } from './index.js';

function keys(value: unknown, path = ''): string[] {
  if (typeof value !== 'object' || value === null) return [path];
  return Object.entries(value).flatMap(([key, child]) => keys(child, `${path}.${key}`));
}

const read = (locale: string) =>
  JSON.parse(
    readFileSync(new URL(`../messages/${locale}.json`, import.meta.url), 'utf8'),
  ) as unknown;

test.each(locales)('%s has the same text keys as English', (locale) => {
  expect(keys(read(locale)).sort()).toEqual(keys(read('en')).sort());
});
