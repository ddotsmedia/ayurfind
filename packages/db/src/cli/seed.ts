import { locality, openDatabase } from '../index.js';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');
if (process.env.NODE_ENV !== 'development' && process.env.NODE_ENV !== 'test') {
  throw new Error('Sample data is only for development and test');
}

// Made-up places. No real listing data belongs here.
const samples = [
  {
    nameEn: 'Sample Town One',
    nameHi: 'नमूना नगर एक',
    location: { latitude: 28.62, longitude: 77.21 },
  },
  {
    nameEn: 'Sample Town Two',
    nameHi: 'नमूना नगर दो',
    location: { latitude: 28.57, longitude: 77.32 },
  },
  { nameEn: 'Sample Town Three', nameHi: null, location: { latitude: 19.08, longitude: 72.88 } },
];

const { db, close } = openDatabase(url);
try {
  if ((await db.$count(locality)) === 0) await db.insert(locality).values(samples);
  console.log('Sample data is ready.');
} finally {
  await close();
}
