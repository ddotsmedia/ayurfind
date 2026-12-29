import { expect, test } from 'vitest';
import { nearbyPlacesQuery, publicPlace } from './places.js';

test('unlisted fields are dropped', () => {
  const row = {
    id: '019b6b1e-5d5c-7000-8000-000000000001',
    nameEn: 'A',
    nameHi: null,
    latitude: 1,
    longitude: 2,
    internalNote: 'private',
  };
  expect(publicPlace.parse(row)).not.toHaveProperty('internalNote');
});

test('positions off the map are refused', () => {
  expect(nearbyPlacesQuery.safeParse({ latitude: '91', longitude: '0' }).success).toBe(false);
});
