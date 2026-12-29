import { expect, test } from 'vitest';
import { loadConfig } from './index.js';

const valid = {
  DATABASE_URL: 'postgres://u:p@localhost:5432/db',
  VALKEY_URL: 'redis://localhost:6379',
  API_URL: 'http://localhost:4000',
  WEB_URL: 'http://localhost:3000',
  AUTH_SECRET: 'x'.repeat(32),
};

test('sign-up is off and mode is production unless set', () => {
  expect(loadConfig(valid)).toMatchObject({ AUTH_SIGNUP_ENABLED: false, NODE_ENV: 'production' });
});

test('errors name the setting without showing its value', () => {
  const load = () => loadConfig({ ...valid, AUTH_SECRET: 'too-short' });
  expect(load).toThrow(/AUTH_SECRET/);
  expect(load).not.toThrow(/too-short/);
});
