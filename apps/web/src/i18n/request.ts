import type en from '@ayurfind/i18n/messages/en.json';
import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const messages = (await import(`@ayurfind/i18n/messages/${locale}.json`)) as {
    default: typeof en;
  };
  return { locale, messages: messages.default, timeZone: 'Asia/Kolkata' };
});
