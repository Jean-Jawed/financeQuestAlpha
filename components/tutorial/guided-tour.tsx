/**
 * PASTFOLIO - COMPONENT: GuidedTour
 * Visite guidée de la partie : un projecteur éclaire un élément de l'écran,
 * une « note du fondé de pouvoir » l'explique. Les étapes clés attendent le
 * geste du joueur (choisir une valeur, acheter, clore la séance).
 *
 * Les éléments éclairés portent data-tour="…" (écran de partie, fenêtre du
 * ticket). Le voile laisse passer les clics : le jeu reste jouable pendant la
 * visite. Règles de déclenchement : lib/tutorial/rules.ts
 */

'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { EnamelButton } from '@/components/machine/instruments';
import { useI18n } from '@/lib/i18n/client';
import { tutorialLaunch } from '@/lib/tutorial/rules';
import { useTutorial, type TourEvent } from '@/lib/tutorial/store';
import { cn } from '@/lib/utils/cn';

// ==========================================
// ÉTAPES
// ==========================================

export type TourStepId = 'welcome' | 'value' | 'book' | 'chart' | 'desk' | 'positions' | 'session' | 'news' | 'journal' | 'help';
export type TourLayout = 'desk' | 'mobile';

interface TourStep {
  id: TourStepId;
  /** Éléments à éclairer (data-tour), le premier visible l'emporte ; aucun : note au centre */
  targets?: string[];
  /** Geste attendu avant de passer à la suite */
  wait?: TourEvent;
  /** Mise en page où l'étape a lieu (défaut : les deux) */
  only?: TourLayout;
}

const STEPS: TourStep[] = [
  { id: 'welcome' },
  { id: 'value', targets: ['value'] },
  { id: 'book', targets: ['book'], wait: 'select' },
  { id: 'chart', targets: ['chart'], only: 'desk' },
  { id: 'desk', targets: ['desk', 'order-button'], wait: 'order' },
  { id: 'positions', targets: ['positions'] },
  { id: 'session', targets: ['session'], wait: 'session' },
  // Juste après la première séance : la première édition vient de paraître
  { id: 'news', targets: ['news'] },
  { id: 'journal', targets: ['journal'] },
  { id: 'help', targets: ['help'] },
];

export function tourSteps(layout: TourLayout): TourStep[] {
  return STEPS.filter((step) => !step.only || step.only === layout);
}

// ==========================================
// GÉOMÉTRIE
// ==========================================

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

const GUTTER = 16;
const PAD = 6;

/** Boîte d'un élément ; un enveloppeur display: contents prend celle de ses enfants */
function boxOf(el: Element): Box | null {
  let rects: DOMRect[];
  if (getComputedStyle(el).display === 'contents') {
    rects = Array.from(el.children).map((child) => child.getBoundingClientRect());
  } else {
    rects = [el.getBoundingClientRect()];
  }
  rects = rects.filter((r) => r.width > 0 && r.height > 0);
  if (rects.length === 0) return null;
  const top = Math.min(...rects.map((r) => r.top));
  const left = Math.min(...rects.map((r) => r.left));
  const bottom = Math.max(...rects.map((r) => r.bottom));
  const right = Math.max(...rects.map((r) => r.right));
  return { top, left, width: right - left, height: bottom - top };
}

function findTarget(targets: string[] | undefined): { el: Element; box: Box } | null {
  for (const name of targets ?? []) {
    for (const el of Array.from(document.querySelectorAll(`[data-tour="${name}"]`))) {
      const box = boxOf(el);
      if (box) return { el, box };
    }
  }
  return null;
}

function sameBox(a: Box | null, b: Box | null): boolean {
  if (!a || !b) return a === b;
  return (
    Math.abs(a.top - b.top) < 0.5 &&
    Math.abs(a.left - b.left) < 0.5 &&
    Math.abs(a.width - b.width) < 0.5 &&
    Math.abs(a.height - b.height) < 0.5
  );
}

/**
 * Place de la note, sans jamais couvrir la cible tant que l'écran le permet :
 * à côté d'une cible haute, sinon dessous, dessus, à droite, à gauche ;
 * en dernier recours, contre le bord opposé à la cible
 */
function placeNote(box: Box | null, note: { width: number; height: number }): { top: number; left: number } {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const clampLeft = (x: number) => Math.min(Math.max(x, GUTTER), vw - note.width - GUTTER);
  const clampTop = (y: number) => Math.min(Math.max(y, GUTTER), vh - note.height - GUTTER);

  if (!box) return { top: clampTop((vh - note.height) / 2), left: clampLeft((vw - note.width) / 2) };

  const bottom = box.top + box.height;
  const right = box.left + box.width;
  const centered = clampLeft(box.left + box.width / 2 - note.width / 2);
  const middle = clampTop(box.top + box.height / 2 - note.height / 2);

  const below = vh - bottom >= note.height + 2 * GUTTER && { top: bottom + 12, left: centered };
  const above = box.top >= note.height + 2 * GUTTER && { top: box.top - 12 - note.height, left: centered };
  const onRight = vw - right >= note.width + 2 * GUTTER && { top: middle, left: right + GUTTER };
  const onLeft = box.left >= note.width + 2 * GUTTER && { top: middle, left: box.left - note.width - GUTTER };

  const order = box.height > vh * 0.5 ? [onRight, onLeft, below, above] : [below, above, onRight, onLeft];
  const fit = order.find(Boolean);
  if (fit) return fit;

  const targetLow = box.top + box.height / 2 > vh / 2;
  return { top: targetLow ? GUTTER : vh - note.height - GUTTER, left: centered };
}

/** Bas des bandeaux collants (en-tête du site, bandeau du joueur sur téléphone) */
function stickyOffset(): number {
  let offset = 0;
  for (const el of Array.from(document.querySelectorAll('header, [data-tour="value"]'))) {
    const style = getComputedStyle(el);
    if (style.position === 'sticky' || style.position === 'fixed') {
      const rect = el.getBoundingClientRect();
      if (rect.top <= 1 + offset && rect.bottom > offset) offset = Math.max(offset, rect.bottom);
    }
  }
  return offset;
}

// ==========================================
// COMPOSANT
// ==========================================

interface GuidedTourProps {
  layout: TourLayout;
  /** Date en jeu et capital, pour l'accueil */
  date: string;
  cash: string;
  /** Indice de référence du scénario */
  benchmark: string;
  /** Tempo synchronisé : la séance ne se clôt pas d'un clic, l'étape n'attend pas */
  sync: boolean;
  /** Préparer l'écran pour l'étape (onglet, ticket) */
  onStep: (id: TourStepId) => void;
}

export function GuidedTour({ layout, date, cash, benchmark, sync, onStep }: GuidedTourProps) {
  const { m, fmt } = useI18n();
  const t = m.tutorial;
  const { state, step, load, start, goTo, finish, setAwaiting } = useTutorial();
  const [offer, setOffer] = useState(false);

  // Lecture de l'état au chargement de la partie : démarrage, proposition ou rien
  const launched = useRef(false);
  useEffect(() => {
    if (launched.current) return;
    launched.current = true;
    load().then((loaded) => {
      if (!loaded) return;
      const launch = tutorialLaunch(loaded);
      if (launch === 'auto') start();
      if (launch === 'offer') setOffer(true);
    });
  }, [load, start]);

  // Quitter la partie interrompt la visite sans rien enregistrer
  useEffect(() => () => useTutorial.setState({ step: null, awaiting: null }), []);

  const steps = tourSteps(layout);
  const current = step !== null ? steps[Math.min(step, steps.length - 1)] : null;
  const wait = current?.wait && !(current.id === 'session' && sync) ? current.wait : null;

  // Préparer l'écran et annoncer le geste attendu
  useEffect(() => {
    if (!current) return;
    onStep(current.id);
    setAwaiting(wait);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id, wait]);

  if (offer && step === null && state?.status === null) {
    return (
      <TourOffer
        layout={layout}
        onAccept={() => {
          setOffer(false);
          start();
        }}
        onDecline={() => {
          setOffer(false);
          finish('skip');
        }}
        onLater={() => {
          setOffer(false);
          finish('defer');
        }}
      />
    );
  }

  if (!current || step === null) return null;

  const index = steps.indexOf(current);
  const last = index === steps.length - 1;
  const copy = t.steps[current.id] as { title: string; body: string; mobileBody?: string; syncBody?: string; action?: string };
  const body =
    current.id === 'session' && sync && copy.syncBody
      ? copy.syncBody
      : layout === 'mobile' && copy.mobileBody
        ? copy.mobileBody
        : copy.body;

  return (
    <Spotlight key={current.id} targets={current.targets} layout={layout}>
      <div className="flex items-start justify-between gap-3">
        <p className="label text-[10px] text-ivory-dim">
          {t.guide} · <span className="num">{fmt(t.progress, { step: index + 1, total: steps.length })}</span>
        </p>
        {current.id !== 'welcome' && (
          <button
            type="button"
            onClick={() => finish(last ? 'complete' : 'defer')}
            className="-mr-1 -mt-1 rounded p-1 text-ivory-dim transition-colors hover:text-ivory-ink"
            aria-label={t.quit}
            title={t.quit}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <h2 id="tour-title" className="mt-1 font-display text-xl font-semibold leading-tight">
        {copy.title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed">{fmt(body, { date, cash, benchmark })}</p>

      {/* Progression */}
      <div className="mt-3 flex gap-1" aria-hidden>
        {steps.map((s, i) => (
          <span key={s.id} className={cn('h-1 flex-1 rounded-full', i <= index ? 'bg-brass-deep' : 'bg-ivory-line/40')} />
        ))}
      </div>

      {wait && copy.action ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <span className="relative flex h-2.5 w-2.5" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-enamel-green opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-enamel-green" />
            </span>
            {fmt(t.waiting, { action: copy.action })}
          </p>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            className="text-xs text-ivory-dim underline underline-offset-2 hover:text-ivory-ink"
          >
            {t.skipStep}
          </button>
        </div>
      ) : current.id === 'welcome' ? (
        <div className="mt-4 flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
          <button type="button" onClick={() => finish('skip')} className="text-xs text-ivory-dim underline underline-offset-2 hover:text-ivory-ink">
            {t.skip}
          </button>
          <button type="button" onClick={() => finish('defer')} className="text-xs text-ivory-dim underline underline-offset-2 hover:text-ivory-ink">
            {t.later}
          </button>
          <EnamelButton tone="green" size="sm" onClick={() => goTo(1)} autoFocus>
            {t.start}
          </EnamelButton>
        </div>
      ) : (
        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => goTo(Math.max(index - 1, 0))}
            className="text-xs text-ivory-dim underline underline-offset-2 hover:text-ivory-ink"
          >
            {t.back}
          </button>
          <EnamelButton tone={last ? 'green' : 'brass'} size="sm" onClick={() => (last ? finish('complete') : goTo(index + 1))} autoFocus>
            {last ? t.finish : t.next}
          </EnamelButton>
        </div>
      )}
    </Spotlight>
  );
}

// ==========================================
// PROJECTEUR ET NOTE
// ==========================================

function Spotlight({ targets, layout, children }: { targets?: string[]; layout: TourLayout; children: React.ReactNode }) {
  const noteRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const boxRef = useRef<Box | null>(null);

  // Amener la cible à l'écran (après le changement d'onglet ou l'ouverture du ticket)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const found = findTarget(targets);
      if (!found) return;
      // Cible fixe ou collante (barre d'action, bandeau) : déjà à l'écran
      const position = getComputedStyle(found.el).position;
      if (position === 'fixed' || position === 'sticky' || found.el.closest('[role="dialog"]')) return;
      const offset = stickyOffset();
      const room = window.innerHeight - offset;
      const wanted = found.box.height > room - 2 * GUTTER ? offset + GUTTER : offset + (room - found.box.height) / 2;
      window.scrollBy({ top: found.box.top - wanted, behavior: 'smooth' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [targets]);

  // Suivre la cible (défilement, onglets, chargement des listes) image par image
  const measure = useCallback(() => {
    const found = findTarget(targets);
    const next = found
      ? {
          top: found.box.top - PAD,
          left: found.box.left - PAD,
          width: found.box.width + PAD * 2,
          height: found.box.height + PAD * 2,
        }
      : null;
    if (!sameBox(next, boxRef.current)) {
      boxRef.current = next;
      setBox(next);
    }
    const note = noteRef.current;
    if (note) {
      const placed = placeNote(next, { width: note.offsetWidth, height: note.offsetHeight });
      setPosition((prev) => (prev && Math.abs(prev.top - placed.top) < 0.5 && Math.abs(prev.left - placed.left) < 0.5 ? prev : placed));
    }
  }, [targets]);

  useLayoutEffect(() => {
    let frame = 0;
    const loop = () => {
      measure();
      frame = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(frame);
  }, [measure]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[60]">
      {box ? (
        <div
          className="tour-spotlight absolute animate-fade rounded-xl"
          style={{ top: box.top, left: box.left, width: box.width, height: box.height }}
          aria-hidden
        />
      ) : (
        // Pas de cible : voile plein, la note au centre
        <div className="pointer-events-auto absolute inset-0 animate-fade bg-[#050b09]/70" aria-hidden />
      )}

      <div
        ref={noteRef}
        role="dialog"
        aria-modal="false"
        aria-labelledby="tour-title"
        className={cn(
          'ivory pointer-events-auto absolute animate-rise p-4 shadow-lift',
          layout === 'mobile' ? 'w-[calc(100vw-2rem)] max-w-sm' : 'w-[22rem]',
          !position && 'invisible'
        )}
        style={position ?? undefined}
      >
        {children}
      </div>
    </div>
  );
}

// ==========================================
// PROPOSITION (joueurs qui se disent expérimentés)
// ==========================================

function TourOffer({
  layout,
  onAccept,
  onDecline,
  onLater,
}: {
  layout: TourLayout;
  onAccept: () => void;
  onDecline: () => void;
  onLater: () => void;
}) {
  const { m } = useI18n();
  const t = m.tutorial;

  return (
    <div
      role="status"
      className={cn(
        'ivory fixed z-[45] flex animate-rise flex-col gap-3 p-4 shadow-lift',
        layout === 'mobile' ? 'inset-x-4 bottom-[calc(6.5rem+env(safe-area-inset-bottom))]' : 'bottom-6 left-6 w-[22rem]'
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm leading-relaxed">{t.offer.text}</p>
        <button
          type="button"
          onClick={onLater}
          className="-mr-1 -mt-1 rounded p-1 text-ivory-dim transition-colors hover:text-ivory-ink"
          aria-label={t.later}
          title={t.later}
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="flex items-center justify-end gap-4">
        <button type="button" onClick={onDecline} className="text-xs text-ivory-dim underline underline-offset-2 hover:text-ivory-ink">
          {t.offer.no}
        </button>
        <EnamelButton tone="green" size="sm" onClick={onAccept}>
          {t.offer.yes}
        </EnamelButton>
      </div>
    </div>
  );
}
