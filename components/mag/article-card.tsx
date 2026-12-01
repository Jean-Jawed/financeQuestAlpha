/**
 * PASTFOLIO - COMPONENT: ArticleCard
 * Carte d'article ou de fiche de La Gazette : image, titre, chapô, temps de lecture
 * compact : image à gauche, chapô sur trois lignes (accueil, colonne étroite)
 */

import Image from 'next/image';
import Link from 'next/link';
import type { Locale } from '@/lib/i18n/config';
import { getI18n } from '@/lib/i18n/server';
import type { LocalizedArticle } from '@/content/mag';

export function ArticleCard({
  article,
  locale,
  compact = false,
}: {
  article: LocalizedArticle;
  locale: Locale;
  compact?: boolean;
}) {
  const { site, fmt, href } = getI18n(locale);
  const fiche = article.kind === 'fiche';
  const readingTime = fmt(site.mag.readingTime, { minutes: article.readingMinutes });

  return (
    <article
      className={`panel group relative flex overflow-hidden transition-colors hover:border-brass/60 ${compact ? 'flex-row' : 'flex-col'}`}
    >
      <div
        className={`relative overflow-hidden bg-paper ${compact ? 'w-32 shrink-0 border-r border-line sm:w-44' : 'aspect-[4/3] border-b border-line'}`}
      >
        <Image
          src={article.image}
          alt={article.imageAlt}
          fill
          sizes={fiche ? '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw' : '(min-width: 768px) 50vw, 100vw'}
          className="engraving object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </div>
      <div className={`flex flex-1 flex-col ${compact ? 'p-4' : 'p-6'}`}>
        <p className="label text-brass">{fiche ? `${site.mag.ficheLabel} · ${readingTime}` : readingTime}</p>
        <h3 className={`mt-2 font-display font-semibold leading-snug text-paper ${compact ? 'text-xl' : 'text-2xl'}`}>
          {/* Lien étendu à toute la carte */}
          <Link href={href(article.paths[locale])} className="after:absolute after:inset-0">
            {article.title}
          </Link>
        </h3>
        <p className={`mt-3 flex-1 text-paper-dim ${compact ? 'line-clamp-3 text-sm' : ''}`}>{article.lead}</p>
        <span className="mt-5 font-label text-sm font-semibold uppercase tracking-label text-brass transition-colors group-hover:text-brass-bright">
          {fiche ? site.mag.readFiche : site.mag.read} →
        </span>
      </div>
    </article>
  );
}
