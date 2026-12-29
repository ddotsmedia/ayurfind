import { migrateDatabase, openDatabase } from '../index.js';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');

const { db, close } = openDatabase(url);
try {
  await migrateDatabase(db);
  console.log('Database is up to date.');
} finally {
  await close();
}
