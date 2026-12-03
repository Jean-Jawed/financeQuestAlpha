/**
 * PASTFOLIO - SITEMAP
 * /sitemap.xml : pages publiques dans les deux langues, avec leurs alternatives hreflang
 *
 * Google ignore priority et changefreq ; il se sert de lastmod quand il est
 * exact. Chaque page porte donc la date de sa dernière vraie modification :
 * à mettre à jour quand le contenu d'une page change.
 */

import type { MetadataRoute } from 'next';
import { listArticles } from '@/content/mag';
import { LOCALES } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/paths';
import { loadCoverage } from '@/lib/market/coverage-display';
import { absoluteUrl, languageAlternates } from '@/lib/seo';

/** Revalidé une fois par jour : suit la mise à jour mensuelle des cours */
export const revalidate = 86400;

interface PublicPage {
  path: string;
  priority: number;
  changeFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  /** Dernière modification du contenu (YYYY-MM-DD) ; absent pour une page qui change sans cesse */
  updated?: string;
  /** La page affiche la période couverte : elle change aussi à chaque import de cours */
  showsCoverage?: boolean;
  /** La page liste les articles : elle change à chaque publication */
  listsArticles?: boolean;
}

/** Pages publiques indexables, chemin sans langue */
const PUBLIC_PAGES: PublicPage[] = [
  { path: '/', priority: 1, changeFrequency: 'weekly', updated: '2026-12-03', showsCoverage: true, listsArticles: true },
  { path: '/about', priority: 0.9, changeFrequency: 'monthly', updated: '2026-12-03', showsCoverage: true, listsArticles: true },
  { path: '/mag', priority: 0.8, changeFrequency: 'weekly', updated: '2026-11-01', listsArticles: true },
  { path: '/faq', priority: 0.6, changeFrequency: 'monthly', updated: '2026-12-01', showsCoverage: true },
  { path: '/signup', priority: 0.5, changeFrequency: 'yearly', updated: '2026-11-01' },
  { path: '/leaderboard', priority: 0.4, changeFrequency: 'daily' },
  { path: '/privacy', priority: 0.1, changeFrequency: 'yearly', updated: '2026-12-03' },
];

/** Dossiers de fond : les portes d'entrée depuis les moteurs ; fiches : définitions courtes */
const ARTICLE_PRIORITY = { article: 0.8, fiche: 0.6 } as const;

/** La plus récente de plusieurs dates YYYY-MM-DD */
function latest(...dates: Array<string | null | undefined>): string | undefined {
  return dates.filter((date): date is string => Boolean(date)).sort().at(-1);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const coverage = await loadCoverage('sitemap');
  const lastArticleUpdate = latest(...listArticles(LOCALES[0]).map((article) => article.updated));

  const pages = PUBLIC_PAGES.flatMap((page) => {
    const lastModified = page.updated
      ? latest(
          page.updated,
          page.showsCoverage ? coverage?.updatedAt : undefined,
          page.listsArticles ? lastArticleUpdate : undefined
        )
      : undefined;

    return LOCALES.map((locale) => ({
      url: absoluteUrl(localizePath(locale, page.path)),
      ...(lastModified && { lastModified }),
      changeFrequency: page.changeFrequency,
      priority: page.priority,
      alternates: { languages: languageAlternates(page.path) },
    }));
  });

  const articles = LOCALES.flatMap((locale) =>
    listArticles(locale).map((article) => ({
      url: absoluteUrl(localizePath(locale, article.paths[locale])),
      lastModified: article.updated,
      changeFrequency: 'monthly' as const,
      priority: ARTICLE_PRIORITY[article.kind],
      alternates: { languages: languageAlternates(article.paths) },
    }))
  );

  return [...pages, ...articles];
}
