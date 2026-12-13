/**
 * PASTFOLIO - LES NOUVELLES DU MONDE : la manchette (bureau) et le bandeau (téléphone)
 *
 * Manchette : bande de papier toujours à la même place, en tête de l'écran de jeu.
 * Elle s'imprime à chaque nouvelle séance ; un jour sans nouvelle, elle se fait
 * discrète (plus basse, sans image) mais ne disparaît pas : la mise en page ne
 * saute jamais d'une séance à l'autre.
 */

'use client';

import { useI18n } from '@/lib/i18n/client';
import { newsImageUrl } from '@/lib/news/images';
import { cn } from '@/lib/utils/cn';
import type { NewsEdition, NewsItem } from '@/lib/news/types';

export type NewsView = 'today' | 'archive';

/** Date longue du journal : « Lundi 16 mars 2020 » */
export function useNewsDate() {
  const { locale } = useI18n();
  return (iso: string, withWeekday = true, capitalize = true) => {
    const text = new Date(`${iso}T12:00:00Z`).toLocaleDateString(locale === 'en' ? 'en-GB' : 'fr-FR', {
      weekday: withWeekday ? 'long' : undefined,
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
    return capitalize ? text.charAt(0).toUpperCase() + text.slice(1) : text;
  };
}

/** Surtitre d'une nouvelle : « À la une », sinon sa rubrique */
export function useKicker() {
  const { m } = useI18n();
  return (item: NewsItem) => (item.importance === 3 ? m.game.news.kicker.une : m.game.news.kicker[item.type]);
}

interface BandProps {
  edition: NewsEdition | null;
  error: boolean;
  session: number;
  /** Nouvelle séance arrivée dans cette visite : la manchette s'imprime */
  fresh: boolean;
  onOpen: (view: NewsView) => void;
}

export function NewsBand({ edition, error, session, fresh, onOpen }: BandProps) {
  const { m, fmt, plural } = useI18n();
  const t = m.game.news;
  const longDate = useNewsDate();
  const kicker = useKicker();

  const masthead = (date: string | null) => (
    <div className="min-w-0 shrink-0">
      <p className="masthead text-2xl">{t.name}</p>
      <p className="mt-1 font-label text-[11px] font-semibold uppercase tracking-label text-ivory-dim">
        {date ? `${longDate(date)} · ${fmt(t.session, { count: session })}` : ' '}
      </p>
    </div>
  );

  // Chargement ou erreur : la bande garde sa place, sans contenu
  if (!edition) {
    return (
      <div className="newsprint newsprint-rule flex items-center gap-5 rounded-md px-5 py-2.5 opacity-80">
        {masthead(null)}
        <span className="h-10 w-px self-stretch bg-ivory-line" aria-hidden />
        <p className="font-display text-sm italic text-ivory-dim">{error ? t.unavailable : t.loading}</p>
      </div>
    );
  }

  const [top, ...rest] = edition.items;
  const skipped =
    edition.skipped > 0 ? fmt(plural(edition.skipped, t.skippedOne, t.skippedOther), { count: edition.skipped }) : null;

  if (!top) {
    return (
      <div
        key={edition.date}
        className={cn(
          'newsprint newsprint-rule flex items-center gap-5 rounded-md bg-gradient-to-b from-[#e9dfc8] to-[#d9cba9] px-5 py-2',
          fresh && 'animate-press-in'
        )}
      >
        {masthead(edition.date)}
        <span className="w-px self-stretch bg-ivory-line" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="font-label text-[11px] font-bold uppercase tracking-label text-ivory-dim">{t.noEdition}</p>
          <p className="truncate font-display text-[15px] font-semibold text-[#4b3f2a]">
            {edition.last ? fmt(t.lastEdition, { date: longDate(edition.last.date, true, false), title: edition.last.title }) : t.calm}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          {skipped && <span className="num text-xs text-ivory-dim">{skipped}</span>}
          <ReadButton onClick={() => onOpen('archive')}>{t.archives} ›</ReadButton>
        </div>
      </div>
    );
  }

  const une = top.importance === 3;
  return (
    <div
      key={edition.date}
      className={cn('newsprint newsprint-rule flex items-center gap-5 rounded-md px-5 py-3', fresh && 'animate-press-in')}
    >
      {masthead(edition.date)}
      <span className="w-px self-stretch bg-ivory-line" aria-hidden />
      <button
        type="button"
        onClick={() => onOpen('today')}
        className="group flex min-w-0 flex-1 items-center gap-4 text-left focus-visible:outline-none"
      >
        <img
          src={newsImageUrl(top.image)}
          alt=""
          width={128}
          height={72}
          className="h-[72px] w-32 shrink-0 rounded-sm object-cover shadow-[0_0_0_1px_rgb(42_32_20/0.35)]"
        />
        <span className="min-w-0">
          <span
            className={cn(
              'flex items-center gap-2 font-label text-[11px] font-bold uppercase tracking-[0.16em]',
              une ? 'text-loss-deep' : 'text-ivory-dim'
            )}
          >
            {kicker(top)}
            {fresh && <span className="rounded-sm bg-loss-deep px-1.5 text-[10px] tracking-label text-[#fff3e6]">{t.fresh}</span>}
          </span>
          <span className="mt-0.5 block font-display text-[21px] font-bold leading-tight [text-wrap:balance] group-hover:underline group-focus-visible:underline">
            {top.title}
          </span>
          {top.lede && <span className="mt-0.5 block truncate text-[13px] text-[#4b3f2a]">{top.lede}</span>}
        </span>
      </button>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <span className="num text-xs text-ivory-dim">
          {rest.length > 0 ? fmt(plural(rest.length, t.moreOne, t.moreOther), { count: rest.length }) : t.only}
        </span>
        {skipped && <span className="num text-xs text-ivory-dim">{skipped}</span>}
        <ReadButton onClick={() => onOpen(skipped ? 'archive' : 'today')}>{t.read} ›</ReadButton>
      </div>
    </div>
  );
}

function ReadButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded border border-ivory-ink px-3 py-1.5 font-label text-xs font-bold uppercase tracking-label text-ivory-ink transition-colors hover:bg-ivory-ink hover:text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
    >
      {children}
    </button>
  );
}

/** Téléphone : rappel de la une en tête des autres onglets, tant que le journal n'a pas été ouvert */
export function NewsStrip({ item, onOpen }: { item: NewsItem; onOpen: () => void }) {
  const { m } = useI18n();
  const kicker = useKicker();
  return (
    <button
      type="button"
      onClick={onOpen}
      className="newsprint grid w-full grid-cols-[56px_minmax(0,1fr)] items-center gap-3 rounded-md p-2 text-left"
    >
      <img src={newsImageUrl(item.image)} alt="" width={56} height={32} className="h-8 w-14 rounded-sm object-cover" />
      <span className="min-w-0">
        <span className="block font-label text-[10px] font-bold uppercase tracking-label text-loss-deep">
          {kicker(item)} · {m.game.news.name}
        </span>
        <span className="block font-display text-[13px] font-bold leading-tight">{item.title}</span>
      </span>
    </button>
  );
}
