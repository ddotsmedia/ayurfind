import { customType } from 'drizzle-orm/pg-core';

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

/** Reads the hex form PostGIS returns: byte order, type with SRID flag, SRID, longitude, latitude. */
export function readPoint(hex: string): GeoPoint {
  const bytes = Buffer.from(hex, 'hex');
  if (bytes.length !== 25 || bytes[0] !== 1 || bytes.readUInt32LE(1) !== 0x20000001) {
    throw new Error('Expected a point with a coordinate system');
  }
  return { longitude: bytes.readDoubleLE(9), latitude: bytes.readDoubleLE(17) };
}

export function writePoint({ latitude, longitude }: GeoPoint): string {
  return `SRID=4326;POINT(${longitude} ${latitude})`;
}

/**
 * A map point in WGS 84. Drizzle's own `geometry` column drops the coordinate system from its
 * migrations (drizzle-kit 0.31), so the type is written out in full here.
 */
export const geoPoint = customType<{ data: GeoPoint; driverData: string }>({
  dataType: () => 'geometry(Point,4326)',
  fromDriver: readPoint,
  toDriver: writePoint,
});
