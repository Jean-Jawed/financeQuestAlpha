/**
 * PASTFOLIO - LES NOUVELLES DU MONDE : le journal
 * <NewsPaper> : édition du jour (une, actifs concernés, autres nouvelles) et archives
 *   depuis la semaine « avant votre arrivée ». Tiroir sur le bureau, onglet sur téléphone.
 * <NewsDrawer> : le journal en tiroir à droite (bureau)
 * <SpecialEdition> : les jours de une, le journal tombe en grand sur l'écran
 */

'use client';

import { useEffect, useRef } from 'react';
import { useI18n } from '@/lib/i18n/client';
import { newsImageUrl } from '@/lib/news/images';
import { cn } from '@/lib/utils/cn';
import type { NewsAsset, NewsEdition, NewsItem } from '@/lib/news/types';
import { useNewsArchive } from './use-news';
import { useKicker, useNewsDate, type NewsView } from './news-band';

interface PaperProps {
  gameId: string;
  currentDate: string;
  startDate: string;
  session: number;
  edition: NewsEdition | null;
  error: boolean;
  view: NewsView;
  onView: (view: NewsView) => void;
  onSelectAsset: (asset: NewsAsset) => void;
  /** Téléphone : en-tête plus petit, archives à la suite de l'édition */
  compact?: boolean;
}

export function NewsPaper({ gameId, currentDate, startDate, session, edition, error, view, onView, onSelectAsset, compact }: PaperProps) {
  const { m, fmt, f } = useI18n();
  const t = m.game.news;
  const longDate = useNewsDate();
  const showArchive = compact || view === 'archive';
  const archive = useNewsArchive(gameId, currentDate, showArchive);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className={cn('border-b-[3px] border-double border-ivory-ink text-center', compact ? 'pb-2' : 'px-6 pb-2.5 pt-5')}>
        <p className={cn('masthead', compact ? 'text-[26px]' : 'text-[34px]')}>{t.name}</p>
        <p className="mt-2 flex justify-between gap-3 font-label text-[11px] font-semibold uppercase tracking-label text-ivory-dim">
          <span>{longDate(currentDate, !compact)}</span>
          <span>{fmt(t.session, { count: session })}</span>
        </p>
      </header>

      {!compact && (
        <nav className="flex border-b border-ivory-line px-6" aria-label={t.name}>
          {(['today', 'archive'] as const).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => onView(id)}
              className={cn(
                'border-b-[3px] px-3 pb-2 pt-2.5 font-label text-xs font-bold uppercase tracking-label',
                view === id ? 'border-loss-deep text-ivory-ink' : 'border-transparent text-ivory-dim hover:text-ivory-ink'
              )}
            >
              {id === 'today' ? t.today : fmt(t.archivesSince, { date: f.date(startDate) })}
            </button>
          ))}
        </nav>
      )}

      <div className={cn('grid content-start gap-4', compact ? 'pt-3' : 'min-h-0 flex-1 overflow-y-auto px-6 pb-8 pt-5')}>
        {(compact || view === 'today') && <TodayEdition edition={edition} error={error} onSelectAsset={onSelectAsset} />}
        {compact && <p className="mt-2 font-label text-[11px] font-bold uppercase tracking-label text-ivory-dim">{t.archives}</p>}
        {showArchive && <Archive archive={archive.data} error={archive.error} currentDate={currentDate} compact={compact} />}
      </div>
    </div>
  );
}

function TodayEdition({ edition, error, onSelectAsset }: { edition: NewsEdition | null; error: boolean; onSelectAsset: (asset: NewsAsset) => void }) {
  const { m, fmt } = useI18n();
  const t = m.game.news;
  const longDate = useNewsDate();
  const kicker = useKicker();

  if (!edition) return <p className="py-6 text-center font-display italic text-ivory-dim">{error ? t.unavailable : t.loading}</p>;

  const [top, ...rest] = edition.items;
  if (!top) {
    return (
      <>
        <p className="py-5 text-center font-display text-lg italic text-ivory-dim">{t.noEdition}.</p>
        {edition.last && (
          <>
            <p className="font-label text-[11px] font-bold uppercase tracking-label text-ivory-dim">
              {fmt(t.lastEditionLabel, { date: longDate(edition.last.date, true, false) })}
            </p>
            <Brief item={edition.last} />
          </>
        )}
      </>
    );
  }

  return (
    <>
      <article>
        <p className={cn('font-label text-[11px] font-bold uppercase tracking-[0.16em]', top.importance === 3 ? 'text-loss-deep' : 'text-ivory-dim')}>
          {kicker(top)}
        </p>
        <img
          src={newsImageUrl(top.image, 'grand')}
          alt=""
          width={1200}
          height={675}
          className="mt-1.5 aspect-video w-full rounded-sm object-cover shadow-[0_0_0_1px_rgb(42_32_20/0.35)]"
        />
        <h3 className="mt-3 font-display text-[26px] font-extrabold leading-[1.1] [text-wrap:balance]">{top.title}</h3>
        {top.lede && <p className="mt-1.5 text-sm text-[#4b3f2a]">{top.lede}</p>}
        <AssetChips assets={top.assets} onSelect={onSelectAsset} />
      </article>
      {rest.map((item) => (
        <Brief key={item.id} item={item} onSelectAsset={onSelectAsset} />
      ))}
    </>
  );
}

function AssetChips({ assets, onSelect }: { assets: NewsAsset[]; onSelect: (asset: NewsAsset) => void }) {
  const { m, fmt } = useI18n();
  if (assets.length === 0) return null;
  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
      <span className="font-label text-[11px] font-semibold uppercase tracking-label text-ivory-dim">{m.game.news.assets}</span>
      {assets.map((asset) => (
        <button
          key={asset.symbol}
          type="button"
          onClick={() => onSelect(asset)}
          title={fmt(m.game.news.openAsset, { name: asset.name })}
          className="rounded-sm border border-ivory-line bg-[#fbf5e8] px-2 py-0.5 text-xs text-ivory-ink transition-colors hover:border-ivory-ink"
        >
          {asset.name}
        </button>
      ))}
    </div>
  );
}

function Brief({ item, onSelectAsset }: { item: NewsItem; onSelectAsset?: (asset: NewsAsset) => void }) {
  const { m } = useI18n();
  return (
    <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-3 border-t border-ivory-line pt-3">
      <img src={newsImageUrl(item.image)} alt="" width={88} height={50} className="h-[50px] w-[88px] rounded-sm object-cover" />
      <div className="min-w-0">
        <p className="font-label text-[10px] font-bold uppercase tracking-[0.14em] text-ivory-dim">{m.game.news.kind[item.importance]}</p>
        <h4 className="font-display text-base font-bold leading-tight">{item.title}</h4>
        {item.lede && <p className="mt-0.5 text-[12.5px] text-[#4b3f2a]">{item.lede}</p>}
        {onSelectAsset && <AssetChips assets={item.assets} onSelect={onSelectAsset} />}
      </div>
    </div>
  );
}

function Archive({
  archive,
  error,
  currentDate,
  compact,
}: {
  archive: { days: { date: string; before: boolean; items: NewsItem[] }[] } | null;
  error: boolean;
  currentDate: string;
  compact?: boolean;
}) {
  const { m } = useI18n();
  const t = m.game.news;
  const longDate = useNewsDate();

  if (!archive) return <p className="py-4 text-center font-display italic text-ivory-dim">{error ? t.unavailable : t.loading}</p>;

  // Téléphone : l'édition du jour est déjà au-dessus
  const played = archive.days.filter((day) => !day.before && !(compact && day.date === currentDate));
  const before = archive.days.filter((day) => day.before);

  const renderDay = (day: (typeof archive.days)[number]) => (
    <section key={day.date} className="grid gap-1.5">
      <h4 className="border-b border-ivory-line pb-0.5 font-label text-xs font-bold uppercase tracking-label text-ivory-ink">
        {longDate(day.date)}
      </h4>
      {day.items.map((item) => (
        <div key={item.id} className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-2.5">
          <img src={newsImageUrl(item.image)} alt="" width={64} height={36} loading="lazy" className="h-9 w-16 rounded-sm object-cover" />
          <p className={cn('font-display text-[14.5px] leading-tight', item.importance === 3 && 'font-extrabold')}>{item.title}</p>
        </div>
      ))}
    </section>
  );

  return (
    <>
      {played.length === 0 && before.length === 0 && <p className="py-4 text-center font-display italic text-ivory-dim">{t.emptyArchive}</p>}
      {played.map(renderDay)}
      {before.length > 0 && (
        <div className="grid gap-2.5 rounded border border-dashed border-ivory-line bg-white/35 p-3">
          <div>
            <p className="font-label text-xs font-bold uppercase tracking-[0.14em] text-loss-deep">{t.before}</p>
            <p className="text-xs text-ivory-dim">{t.beforeHint}</p>
          </div>
          {before.map(renderDay)}
        </div>
      )}
    </>
  );
}

// ==========================================
// BUREAU : TIROIR ET ÉDITION SPÉCIALE
// ==========================================

/** Échap ferme, le défilement de la page est bloqué, le focus va au bouton de fermeture */
function useModal(onClose: () => void) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return closeRef;
}

export function NewsDrawer(props: PaperProps & { onClose: () => void }) {
  const { m } = useI18n();
  const closeRef = useModal(props.onClose);
  return (
    <div className="fixed inset-0 z-[80]">
      <div className="absolute inset-0 animate-fade bg-[rgb(5_10_8/0.62)]" onClick={props.onClose} aria-hidden />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={m.game.news.name}
        className="newsprint absolute inset-y-0 right-0 flex w-[min(520px,100vw)] animate-drawer-in flex-col border-l-[3px] border-l-brass-deep"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={props.onClose}
          aria-label={m.game.news.close}
          className="absolute right-3 top-2.5 z-10 rounded px-2 py-1 text-2xl leading-none text-ivory-ink hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brass"
        >
          ×
        </button>
        <NewsPaper {...props} />
      </aside>
    </div>
  );
}

export function SpecialEdition({
  item,
  date,
  session,
  onClose,
  onRead,
}: {
  item: NewsItem;
  date: string;
  session: number;
  onClose: () => void;
  onRead: () => void;
}) {
  const { m, fmt } = useI18n();
  const t = m.game.news;
  const longDate = useNewsDate();
  const closeRef = useModal(onClose);

  return (
    <div
      className="fixed inset-0 z-[85] flex animate-fade items-start justify-center overflow-y-auto bg-[radial-gradient(800px_500px_at_50%_30%,rgb(10_20_16/0.55),rgb(5_10_8/0.85))] px-4 py-10"
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.special}
        className="newsprint w-[min(760px,100%)] animate-paper-drop rounded-sm px-8 pb-6 pt-5 shadow-[0_30px_80px_rgb(0_0_0/0.7)]"
      >
        <p className="flex justify-between border-b border-ivory-ink pb-1.5 font-label text-[11px] font-semibold uppercase tracking-label text-ivory-dim">
          <span>{longDate(date)}</span>
          <span>{fmt(t.session, { count: session })}</span>
        </p>
        <p className="masthead border-b-[3px] border-double border-ivory-ink pb-1 pt-1.5 text-center text-[54px] font-black">{t.name}</p>
        <p className="mx-auto mt-2.5 w-max bg-loss-deep px-3.5 py-0.5 font-label text-[13px] font-bold uppercase tracking-[0.3em] text-[#fff3e6]">
          {t.special}
        </p>
        <h2 className="mt-3 text-center font-display text-[40px] font-extrabold leading-[1.04] [text-wrap:balance]">{item.title}</h2>
        {item.lede && <p className="mb-3 mt-2 text-center text-[15px] text-[#4b3f2a]">{item.lede}</p>}
        <img
          src={newsImageUrl(item.image, 'grand')}
          alt=""
          width={1200}
          height={675}
          className="aspect-[16/7] max-h-[34vh] w-full rounded-sm object-cover"
        />
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded border border-ivory-ink bg-ivory-ink px-5 py-2.5 font-label text-sm font-bold uppercase tracking-label text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
          >
            {t.resume}
          </button>
          <button
            type="button"
            onClick={onRead}
            className="rounded border border-ivory-ink px-5 py-2.5 font-label text-sm font-bold uppercase tracking-label text-ivory-ink hover:bg-black/5"
          >
            {t.read}
          </button>
        </div>
      </div>
    </div>
  );
}
