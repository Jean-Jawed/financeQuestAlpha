/**
 * PASTFOLIO - IMAGE DE PARTAGE DU SITE
 * Une par langue, à l'image du haut de l'accueil ; les articles du magazine ont la leur
 */

import sharp from 'sharp';
import { isLocale, LOCALES } from '@/lib/i18n/config';
import { fmt } from '@/lib/i18n/format';
import { getSiteMessages } from '@/lib/i18n/messages';
import { loadCoverage } from '@/lib/market/coverage-display';
import { OG_SIZE, renderHomeOgImage } from '@/lib/og';

export const size = OG_SIZE;
/** JPEG : un PNG avec la capture d'écran dépasse 500 Ko, trop lourd pour les aperçus WhatsApp */
export const contentType = 'image/jpeg';
export const alt = 'PastFolio';

/** La période affichée suit les imports de cours */
export const revalidate = 86400;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const site = getSiteMessages(isLocale(locale) ? locale : 'fr');
  const landing = site.home.landing;
  const coverage = await loadCoverage('og-image');

  const png = await renderHomeOgImage({
    eyebrow: site.home.eyebrow,
    title: site.home.title,
    tagline: site.home.subtitle,
    period: fmt(landing.period, {
      start: coverage ? coverage.start.slice(0, 4) : '2015',
      end: coverage ? coverage.end.slice(0, 4) : '2026',
    }),
    chips: [
      { picto: 'gift', enamel: 'green', label: landing.chips.free },
      { picto: 'shield', enamel: 'blue', label: landing.chips.noCard },
      { picto: 'coins', enamel: 'amber', label: landing.chips.fakeMoney },
    ],
  });

  const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { 'Content-Type': contentType, 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800' },
  });
}
