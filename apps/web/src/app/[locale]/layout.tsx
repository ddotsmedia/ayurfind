import type { Metadata } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { Link, routing } from '../../i18n/routing';
import '../globals.css';

interface Props {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return {
    title: `${t('home.title')} | ${t('common.siteName')}`,
    description: t('home.intro'),
    // Test pages stay out of search engines. WP18 decides what may be listed.
    robots: { index: false, follow: false },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations('common');

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider>
          <header className="mx-auto flex max-w-3xl items-center justify-between p-4">
            <span className="font-semibold text-accent">{t('siteName')}</span>
            <nav aria-label={t('language')} className="flex gap-4">
              <Link href="/" locale="en" lang="en" className="underline">
                {t('english')}
              </Link>
              <Link href="/" locale="hi" lang="hi" className="underline">
                {t('hindi')}
              </Link>
            </nav>
          </header>
          <main className="mx-auto max-w-3xl p-4">{children}</main>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
