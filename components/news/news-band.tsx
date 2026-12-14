/**
 * PASTFOLIO - LES NOUVELLES DU MONDE : la manchette (bureau) et le bandeau (téléphone)
 *
 * Téléphone : NewsTicker, bandeau fin et permanent sous la valeur du joueur.
 *
 * Manchette : bande de papier toujours à la même place, en tête de l'écran de jeu.
 * Elle s'imprime à chaque nouvelle séance ; un jour sans nouvelle, elle se fait
 * discrète (plus basse, sans image) mais ne disparaît pas : la mise en page ne
 * saute jamais d'une séance à l'autre.
 */

'use client';

import { useEffect, useState } from 'react';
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

/**
 * Téléphone : bandeau permanent sous la valeur du joueur. La dernière nouvelle en date ;
 * plusieurs nouvelles du jour défilent (toutes les 6 s, à l'arrêt au survol ou au focus) ;
 * un jour sans nouvelle, la dernière édition en grisé. Une pastille tant que le journal
 * de la séance n'a pas été ouvert.
 */
export function NewsTicker({ edition, unseen, onOpen }: { edition: NewsEdition | null; unseen: boolean; onOpen: () => void }) {
  const { m, fmt, locale } = useI18n();
  const t = m.game.news;
  const kicker = useKicker();
  const shortDate = (iso: string) =>
    new Date(`${iso}T12:00:00Z`).toLocaleDateString(locale === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const items = edition?.items ?? [];
  const count = items.length;

  useEffect(() => setIndex(0), [edition?.date]);
  useEffect(() => {
    if (count < 2 || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % count), 6000);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  const item = items[index % Math.max(count, 1)];
  const last = !item ? edition?.last : null;

  // Édition du jour pas encore lue : le bandeau s'agrandit et montre l'image, comme la
  // manchette du bureau ; le journal ouvert, il redevient une ligne fine
  if (unseen && item && edition) {
    return (
      <button
        type="button"
        onClick={onOpen}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        className="newsprint relative flex h-16 w-full items-center gap-3 overflow-hidden rounded-none border-x-0 border-t-0 pl-3 pr-2 text-left"
      >
        <span className="absolute left-1 top-1 z-10 h-2 w-2 rounded-full bg-loss-deep shadow-[0_0_0_2px_#f7efdd]" aria-label={t.unread} />
        <span key={item.id} className="flex min-w-0 flex-1 items-center gap-3 motion-safe:animate-fade">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={newsImageUrl(item.image)}
            alt=""
            width={80}
            height={45}
            className="h-[45px] w-20 shrink-0 rounded-sm object-cover shadow-[0_0_0_1px_rgb(42_32_20/0.35)]"
          />
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline gap-1.5 font-label text-[10px] font-bold uppercase tracking-[0.12em]">
              <span className={item.importance === 3 ? 'text-loss-deep' : 'text-ivory-dim'}>{kicker(item)}</span>
              <span className="truncate font-medium text-ivory-dim">
                · {t.tickerName} · {shortDate(edition.date)}
              </span>
            </span>
            <span className="mt-0.5 line-clamp-2 font-display text-[13px] font-semibold leading-tight">{item.title}</span>
          </span>
        </span>
        {count > 1 && <span className="num shrink-0 self-start pt-2 text-[10px] text-ivory-dim">{(index % count) + 1}/{count}</span>}
        <span className="shrink-0 text-base text-ivory-dim" aria-hidden>›</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="newsprint relative flex h-10 w-full items-center gap-2.5 overflow-hidden rounded-none border-x-0 border-t-0 pl-3 pr-2 text-left"
    >
      {unseen && <span className="absolute left-1 top-1 h-2 w-2 rounded-full bg-loss-deep" aria-label={t.unread} />}
      <span className="masthead shrink-0 border-r border-ivory-line pr-2.5 text-[13px] leading-none">
        {t.tickerName}
        <span className="num mt-0.5 block text-[9px] font-medium not-italic tracking-normal text-ivory-dim">
          {item && edition ? shortDate(edition.date) : t.tickerNone}
        </span>
      </span>
      <span key={item?.id ?? 'none'} className="flex min-w-0 flex-1 items-baseline gap-2 motion-safe:animate-fade">
        {!edition ? (
          <span className="truncate font-display text-[13px] italic text-ivory-dim">{t.loading}</span>
        ) : item ? (
          <>
            <span className={cn('shrink-0 font-label text-[10px] font-bold uppercase tracking-[0.12em]', item.importance === 3 ? 'text-loss-deep' : 'text-ivory-dim')}>
              {kicker(item)}
            </span>
            <span className="truncate font-display text-[13px] font-semibold">{item.title}</span>
          </>
        ) : (
          <>
            <span className="shrink-0 font-label text-[10px] font-bold uppercase tracking-[0.12em] text-ivory-dim">
              {last ? fmt(t.tickerLast, { date: shortDate(last.date) }) : t.noEdition}
            </span>
            <span className="truncate font-display text-[13px] italic text-ivory-dim">{last ? last.title : t.calm}</span>
          </>
        )}
      </span>
      {count > 1 && <span className="num shrink-0 text-[10px] text-ivory-dim">{(index % count) + 1}/{count}</span>}
      <span className="shrink-0 text-base text-ivory-dim" aria-hidden>›</span>
    </button>
  );
}
