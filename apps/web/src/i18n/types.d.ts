import type en from '@ayurfind/i18n/messages/en.json';
import type { routing } from './routing';

// Makes a misspelt text key a type error.
declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof en;
  }
}
