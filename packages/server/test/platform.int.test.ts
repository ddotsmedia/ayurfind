import type { AppConfig } from '@ayurfind/config';
import { locality, openDatabase, type DatabaseHandle } from '@ayurfind/db';
import type { INestApplicationContext } from '@nestjs/common';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';
import { createApi } from '../src/api.js';
import { createWorker } from '../src/worker.js';
import { startServices } from './services.js';

let config: AppConfig;
let stop: () => Promise<void>;
let database: DatabaseHandle;
let api: NestFastifyApplication;
let worker: INestApplicationContext | undefined;

beforeAll(async () => {
  ({ config, stop } = await startServices());
  database = openDatabase(config.DATABASE_URL);
  api = await createApi(config);
  await api.init();
  await api.getHttpAdapter().getInstance().ready();
});

afterAll(async () => {
  await worker?.close();
  await api?.close();
  await database?.close();
  await stop?.();
});

describe('places', () => {
  const delhi = { latitude: 28.6139, longitude: 77.209 };
  const mumbai = { latitude: 19.076, longitude: 72.8777 };

  test('a saved point comes back unchanged', async () => {
    const { db } = database;
    await db.insert(locality).values([
      { nameEn: 'Far sample', location: mumbai },
      { nameEn: 'Near sample', nameHi: 'पास का नमूना', location: delhi },
    ]);
    const [saved] = await db.select().from(locality).where(eq(locality.nameEn, 'Near sample'));
    expect(saved).toMatchObject({ nameHi: 'पास का नमूना', location: delhi });
    expect(saved?.id[14]).toBe('7'); // UUID version
  });

  test('nearby places are ordered by distance in metres, with public fields only', async () => {
    const response = await api.inject({
      url: '/v1/public/places/nearby',
      query: { latitude: '28.6139', longitude: '77.209' },
    });
    expect(response.statusCode).toBe(200);
    const { items } = response.json<{ items: Record<string, unknown>[] }>();
    expect(items.map((item) => item.nameEn)).toEqual(['Near sample', 'Far sample']);
    expect(Object.keys(items[0] ?? {}).sort()).toEqual(
      ['distanceMetres', 'id', 'latitude', 'longitude', 'nameEn', 'nameHi'].sort(),
    );
    // Delhi to Mumbai is about 1,150 km in a straight line.
    expect(items[1]?.distanceMetres).toBeGreaterThan(1_140_000);
    expect(items[1]?.distanceMetres).toBeLessThan(1_160_000);
  });

  test('the distance query can use the map index', async () => {
    const plan = await database.db.transaction(async (tx) => {
      await tx.execute(sql`set local enable_seqscan = off`);
      return tx.execute(sql`explain select id from ${locality}
        order by ${locality.location}::geography <-> 'SRID=4326;POINT(77 28)'::geography limit 5`);
    });
    expect(JSON.stringify(plan.rows)).toContain('locality_location_idx');
  });

  test('a position off the map is refused', async () => {
    const response = await api.inject('/v1/public/places/nearby?latitude=91&longitude=0');
    expect(response.statusCode).toBe(400);
  });
});

describe('sign-in', () => {
  const account = { email: 'test@example.com', password: 'a-long-test-password' };
  const headers = { origin: 'http://localhost:3000' };

  test('a page that needs an account refuses visitors', async () => {
    expect((await api.inject('/v1/me')).statusCode).toBe(401);
  });

  test('sign up, sign in, read own account, sign out', async () => {
    const created = await api.inject({
      method: 'POST',
      url: '/v1/auth/sign-up/email',
      headers,
      payload: { ...account, name: 'Test Person' },
    });
    expect(created.statusCode).toBe(200);

    const signedIn = await api.inject({
      method: 'POST',
      url: '/v1/auth/sign-in/email',
      headers,
      payload: account,
    });
    expect(signedIn.statusCode).toBe(200);
    const cookie = signedIn.cookies.map(({ name, value }) => `${name}=${value}`).join('; ');

    const me = await api.inject({ url: '/v1/me', headers: { cookie } });
    expect(me.json()).toMatchObject({ name: 'Test Person', email: account.email });
    expect(me.body).not.toContain('token');

    const signedOut = await api.inject({
      method: 'POST',
      url: '/v1/auth/sign-out',
      headers: { ...headers, cookie },
      payload: {},
    });
    expect(signedOut.statusCode).toBe(200);
    expect((await api.inject({ url: '/v1/me', headers: { cookie } })).statusCode).toBe(401);
  });

  test('a wrong password is refused', async () => {
    const response = await api.inject({
      method: 'POST',
      url: '/v1/auth/sign-in/email',
      headers,
      payload: { ...account, password: 'not-the-password' },
    });
    expect(response.statusCode).toBe(401);
  });

  test('sign-up is refused when it is turned off', async () => {
    const closed = await createApi({ ...config, AUTH_SIGNUP_ENABLED: false });
    try {
      await closed.init();
      const response = await closed.inject({
        method: 'POST',
        url: '/v1/auth/sign-up/email',
        headers,
        payload: { email: 'other@example.com', password: account.password, name: 'Other' },
      });
      expect(response.statusCode).toBe(400);
    } finally {
      await closed.close();
    }
  });
});

test('a background job runs and the health check sees the worker', async () => {
  const before = await api.inject('/health/ready');
  expect(before.json()).toEqual({ database: true, cache: true, worker: false });

  worker = await createWorker(config);
  await vi.waitFor(
    async () => {
      const after = await api.inject('/health/ready');
      expect(after.json()).toEqual({ database: true, cache: true, worker: true });
    },
    { timeout: 15_000, interval: 250 },
  );
});

test('the API description includes the shared input and output rules', async () => {
  const response = await api.inject('/openapi.json');
  expect(response.statusCode).toBe(200);
  expect(response.body).toContain('/v1/public/places/nearby');
  expect(response.body).toContain('distanceMetres');
});
