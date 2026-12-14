/**
 * PASTFOLIO - LAYOUT RACINE PAR LANGUE
 * /fr/… et /en/… : polices, langue du document, traductions, identité du site
 */

import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { I18nProvider } from '@/lib/i18n/client';
import { LOCALES, type Locale } from '@/lib/i18n/config';
import { getI18n, resolveLocale } from '@/lib/i18n/server';
import { localizePath } from '@/lib/i18n/paths';
import { JsonLd } from '@/components/seo/json-ld';
import { PwaStarter } from '@/components/pwa/install';
import { Analytics } from '@vercel/analytics/next';
import { MonitoringPageviews } from '@/components/monitoring/pageviews';
import { MONITORING_SCRIPT } from '@/lib/monitoring';
import { wikidataThings } from '@/lib/wikidata';
import { absoluteUrl, getSiteUrl, pageMetadata } from '@/lib/seo';
import '../globals.css';

// Polices dans le dépôt (app/fonts, sous-ensemble latin de Google Fonts) : le build ne
// dépend plus de Google, dont les réponses ont déjà fait échouer next/font/google sur Vercel
const display = localFont({
  src: [
    { path: '../fonts/bodoni-moda.woff2', weight: '500 800', style: 'normal' },
    { path: '../fonts/bodoni-moda-italic.woff2', weight: '500 800', style: 'italic' },
  ],
  variable: '--font-display',
  display: 'swap',
  fallback: ['Georgia', 'serif'],
});

const label = localFont({
  src: [
    { path: '../fonts/barlow-condensed-500.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/barlow-condensed-600.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/barlow-condensed-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-label',
  display: 'swap',
  fallback: ['Arial Narrow', 'sans-serif'],
});

const sans = localFont({
  src: [{ path: '../fonts/ibm-plex-sans.woff2', weight: '400 600', style: 'normal' }],
  variable: '--font-sans',
  display: 'swap',
  fallback: ['system-ui', 'sans-serif'],
});

const mono = localFont({
  src: [
    { path: '../fonts/ibm-plex-mono-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/ibm-plex-mono-500.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/ibm-plex-mono-600.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-mono',
  display: 'swap',
  fallback: ['ui-monospace', 'monospace'],
});

/** Les deux langues sont générées à la construction (pages publiques statiques) */
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { site } = getI18n(locale);

  return {
    metadataBase: new URL(getSiteUrl()),
    ...pageMetadata({ locale, path: '/', title: site.seo.defaultTitle, absoluteTitle: true }),
    title: {
      default: site.seo.defaultTitle,
      template: `%s · ${site.seo.siteName}`,
    },
    keywords: site.seo.keywords,
    applicationName: site.seo.siteName,
    // Application installée : icône et barre d'état sur iPhone et iPad
    appleWebApp: { capable: true, title: site.seo.siteName, statusBarStyle: 'black' },
    icons: {
      // Moteurs de recherche : PNG en multiples de 48 px et /favicon.ico en secours
      icon: [
        { url: '/favicon.ico', sizes: '16x16 32x32 48x48' },
        { url: '/icons/icon-48.png', sizes: '48x48', type: 'image/png' },
        { url: '/icons/icon-96.png', sizes: '96x96', type: 'image/png' },
        { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
        { url: '/icon.svg', type: 'image/svg+xml' },
      ],
      apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180' }],
    },
    creator: 'Virgule Studio',
    publisher: 'Virgule Studio',
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0F1D19',
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const locale: Locale = await resolveLocale(params);
  const { ui, site } = getI18n(locale);
  const home = absoluteUrl(localizePath(locale, '/'));

  return (
    <html lang={locale} className={`${display.variable} ${label.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <JsonLd
          data={[
            {
              '@context': 'https://schema.org',
              '@type': 'Organization',
              '@id': `${getSiteUrl()}/#studio`,
              name: 'Virgule Studio',
              url: 'https://virgule-studio.fr',
            },
            {
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              '@id': `${home}#website`,
              name: site.seo.siteName,
              url: home,
              inLanguage: locale,
              description: site.seo.defaultDescription,
              about: wikidataThings(['Q7617907', 'Q475000', 'Q3997173', 'Q1416374'], locale),
              publisher: { '@id': `${getSiteUrl()}/#studio` },
            },
          ]}
        />
        <I18nProvider locale={locale} messages={ui}>
          <PwaStarter />
          {children}
        </I18nProvider>
        {/* Vercel Analytics : pages vues, actif seulement une fois déployé sur Vercel */}
        <Analytics />
        {/* websites-monitoring (tableau de bord de Virgule Studio) : production seulement */}
        {process.env.VERCEL_ENV === 'production' && (
          <>
            <script async src={MONITORING_SCRIPT} />
            <MonitoringPageviews />
          </>
        )}
      </body>
    </html>
  );
}
