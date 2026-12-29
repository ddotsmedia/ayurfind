import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = [
  { path: '/en', lang: 'en', title: 'Find Ayurveda care across India', place: 'Sample Town One' },
  { path: '/hi', lang: 'hi', title: 'पूरे भारत में आयुर्वेद देखभाल खोजें', place: 'नमूना नगर एक' },
];

for (const { path, lang, title, place } of pages) {
  test(`${lang} page shows places from the database and is accessible`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByRole('listitem').first()).toContainText(place);

    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);

    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(violations).toEqual([]);
  });
}

test('the language link switches the page', async ({ page }) => {
  await page.goto('/en');
  await page.getByRole('link', { name: 'हिन्दी' }).click();
  await expect(page).toHaveURL(/\/hi$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
});

test('the worker is running and the API is ready', async ({ request }) => {
  await expect
    .poll(async () => {
      const response = await request.get(`${process.env.API_URL}/health/ready`);
      return (await response.json()) as unknown;
    })
    .toEqual({ database: true, cache: true, worker: true });
});
