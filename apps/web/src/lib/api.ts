import 'server-only';
import { nearbyPlacesResponse, type NearbyPlacesQuery } from '@ayurfind/contracts';

/** Returns null when the API cannot answer, so the page can still be shown. */
export async function getNearbyPlaces(query: NearbyPlacesQuery) {
  const url = new URL('/v1/public/places/nearby', process.env.API_URL ?? 'http://127.0.0.1:4000');
  for (const [name, value] of Object.entries(query)) url.searchParams.set(name, String(value));
  try {
    const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(3_000) });
    if (!response.ok) throw new Error(`API answered ${response.status}`);
    return nearbyPlacesResponse.parse(await response.json()).items;
  } catch (error) {
    console.error('Nearby places failed:', error instanceof Error ? error.message : error);
    return null;
  }
}
