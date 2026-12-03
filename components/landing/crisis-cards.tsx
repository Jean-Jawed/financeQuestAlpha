/**
 * PASTFOLIO - LANDING: CrisisCards
 * « Revivez d'autres crises » : une carte par krach jouable, illustrée d'une
 * caricature d'époque en couleur (Puck, 1901-1913, domaine public)
 */

import Image from 'next/image';
import Link from 'next/link';

export interface CrisisCard {
  id: string;
  /** Date de départ (YYYY-MM-DD) */
  start: string;
  image: string;
  /** Cadrage de l'illustration (object-position), centre par défaut */
  imagePosition?: string;
  title: string;
  text: string;
  /** Lien propre à la carte (la crise présélectionnée), sinon le lien commun */
  href?: string;
}

interface CrisisCardsProps {
  eyebrow: string;
  title: string;
  intro: string;
  cards: CrisisCard[];
  /** Libellé du lien de chaque carte */
  cta: string;
  href: string;
  formatDate: (date: string) => string;
  /** Lien vers tous les scénarios (page Le jeu) */
  more?: { label: string; href: string };
  /** Lien vers le dossier de la Gazette sur les krachs */
  article?: { label: string; href: string };
}

/** Couleur du liseré de date, en alternance */
const ACCENTS = ['bg-[#C2482E]', 'bg-[#2F63A8]', 'bg-[#D18A1F]', 'bg-[#2B8A5C]', 'bg-[#7A55D6]', 'bg-[#1F8C8C]'];

export function CrisisCards({ eyebrow, title, intro, cards, cta, href, formatDate, more, article }: CrisisCardsProps) {
  if (cards.length === 0) return null;
  return (
    <section className="container mx-auto px-4 py-20" aria-labelledby="crises-title">
      <div className="max-w-3xl">
        <p className="label text-brass">{eyebrow}</p>
        <h2 id="crises-title" className="mt-2 font-display text-4xl font-semibold text-paper md:text-5xl">
          {title}
        </h2>
        <p className="mt-3 text-lg text-paper-dim">{intro}</p>
      </div>

      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, index) => (
          <li key={card.id}>
            <Link
              href={card.href ?? href}
              className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-ink-2 transition-[border-color,transform] hover:-translate-y-1 hover:border-brass/60"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={card.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  style={card.imagePosition ? { objectPosition: card.imagePosition } : undefined}
                />
                <span
                  className={`num absolute left-3 top-3 rounded px-2 py-1 text-xs font-semibold text-[#FFF8E8] shadow ${ACCENTS[index % ACCENTS.length]}`}
                >
                  {formatDate(card.start)}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-2xl font-semibold text-paper">{card.title}</h3>
                <p className="mt-2 flex-1 text-paper-dim">{card.text}</p>
                <span className="mt-4 font-label text-sm font-semibold uppercase tracking-label text-brass group-hover:text-brass-bright">
                  {cta} →
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {more && (
        <div className="mt-10 flex justify-center">
          <Link href={more.href} className="inline-flex min-h-12 items-center rounded border border-brass/70 px-6 py-2 text-center font-label text-base font-semibold uppercase tracking-[0.1em] text-brass transition-colors hover:bg-brass/10 hover:text-brass-bright">
            {more.label} →
          </Link>
        </div>
      )}
      {article && (
        <p className="mt-5 text-center">
          <Link href={article.href} className="text-paper-dim underline decoration-brass/60 underline-offset-4 transition-colors hover:text-paper hover:decoration-brass">
            {article.label}
          </Link>
        </p>
      )}
    </section>
  );
}
