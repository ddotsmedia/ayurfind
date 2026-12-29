import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import * as authTables from './schema/auth.js';
import * as placeTables from './schema/places.js';

export { writePoint, type GeoPoint } from './geo-point.js';
export const authSchema = authTables;
export const schema = { ...authTables, ...placeTables };
export const { locality } = placeTables;

export type Database = NodePgDatabase<typeof schema>;

export interface DatabaseHandle {
  db: Database;
  close: () => Promise<void>;
}

export function openDatabase(url: string): DatabaseHandle {
  const pool = new pg.Pool({ connectionString: url, max: 10, connectionTimeoutMillis: 5_000 });
  // Without a listener, a dropped idle connection would stop the whole process.
  pool.on('error', (error) => console.error('Database connection lost:', error.message));
  return { db: drizzle(pool, { schema, casing: 'snake_case' }), close: () => pool.end() };
}

export async function migrateDatabase(db: Database): Promise<void> {
  await migrate(db, { migrationsFolder: fileURLToPath(new URL('../migrations', import.meta.url)) });
}
