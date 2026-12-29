import { defaultLocale, locales } from '@ayurfind/i18n';
import { createNavigation } from 'next-intl/navigation';
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({ locales, defaultLocale, localePrefix: 'always' });
export const { Link } = createNavigation(routing);
