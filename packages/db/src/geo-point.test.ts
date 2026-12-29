import { expect, test } from 'vitest';
import { readPoint, writePoint } from './geo-point.js';

test('longitude is written first', () => {
  expect(writePoint({ latitude: 28.6, longitude: 77.2 })).toBe('SRID=4326;POINT(77.2 28.6)');
});

test('anything other than a located point is refused', () => {
  expect(() => readPoint('0101000000000000000000f03f0000000000000040')).toThrow(/point/);
});
