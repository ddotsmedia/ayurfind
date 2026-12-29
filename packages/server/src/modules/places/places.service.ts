import { locality, writePoint, type Database } from '@ayurfind/db';
import type { NearbyPlacesQuery, NearbyPlacesResponse } from '@ayurfind/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { DATABASE } from '../../core/tokens.js';

@Injectable()
export class PlacesService {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async nearby({ limit, ...point }: NearbyPlacesQuery): Promise<NearbyPlacesResponse> {
    const origin = sql`${writePoint(point)}::geography`;
    const position = sql`${locality.location}::geography`;
    const rows = await this.db
      .select({
        id: locality.id,
        nameEn: locality.nameEn,
        nameHi: locality.nameHi,
        location: locality.location,
        distance: sql<number>`ST_Distance(${position}, ${origin})`.mapWith(Number),
      })
      .from(locality)
      .orderBy(sql`${position} <-> ${origin}`)
      .limit(limit);

    return {
      items: rows.map(({ location, distance, ...place }) => ({
        ...place,
        ...location,
        distanceMetres: Math.round(distance),
      })),
    };
  }
}
