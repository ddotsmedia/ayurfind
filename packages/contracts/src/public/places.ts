import { z } from 'zod';

/** Every field here is public. Fields that are not listed never leave the API. */
export const publicPlace = z.object({
  id: z.uuid(),
  nameEn: z.string(),
  nameHi: z.string().nullable(),
  latitude: z.number(),
  longitude: z.number(),
});

export const publicNearbyPlace = publicPlace.extend({
  distanceMetres: z.number().int().nonnegative(),
});

export const nearbyPlacesQuery = z.object({
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const nearbyPlacesResponse = z.object({ items: z.array(publicNearbyPlace) });

export type PublicNearbyPlace = z.output<typeof publicNearbyPlace>;
export type NearbyPlacesQuery = z.output<typeof nearbyPlacesQuery>;
export type NearbyPlacesResponse = z.output<typeof nearbyPlacesResponse>;
