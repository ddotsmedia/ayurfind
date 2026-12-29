import type { PublicNearbyPlace } from '@ayurfind/contracts';
import { Card } from '@ayurfind/ui';
import { useLocale, useTranslations } from 'next-intl';
import { getNearbyPlaces } from '../../lib/api';

const newDelhi = { latitude: 28.6139, longitude: 77.209, limit: 10 };

// Listings change without a new release, so this page is made for each request.
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  return <Home places={await getNearbyPlaces(newDelhi)} />;
}

function Home({ places }: { places: PublicNearbyPlace[] | null }) {
  const t = useTranslations('home');
  const locale = useLocale();
  return (
    <>
      <h1 className="text-3xl font-bold">{t('title')}</h1>
      <p className="mt-2 text-muted">{t('intro')}</p>
      <h2 className="mt-8 text-xl font-semibold">{t('nearby')}</h2>
      {places === null && <p className="mt-2">{t('unavailable')}</p>}
      {places?.length === 0 && <p className="mt-2">{t('empty')}</p>}
      <ul className="mt-4 grid gap-3">
        {places?.map((place) => (
          <li key={place.id}>
            <Card title={(locale === 'hi' && place.nameHi) || place.nameEn}>
              <p className="text-muted">{t('distance', { km: place.distanceMetres / 1000 })}</p>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
