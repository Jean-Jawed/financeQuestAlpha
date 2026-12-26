/**
 * PASTFOLIO - LANDING: Hero
 * Le haut de l'accueil : on comprend tout de suite où l'on est (un jeu de bourse,
 * la période jouable, l'écran de jeu), et l'on a envie d'entrer.
 * - À gauche : titre, sous-titre de période, appel à jouer, garanties en pictos
 * - À droite : capture de l'écran de jeu, et un tableau d'affichage qui fait défiler
 *   de vraies séances jouables (date en volets, événement en légende)
 * La cloche sonne d'elle-même à l'ouverture quand le navigateur autorise le son
 * (visiteur ayant déjà interagi avec le site) ; un clic la fait sonner à tout moment.
 */

'use client';

import { getImageProps } from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Rosette } from '@/components/brand/guilloche';
import { useI18n } from '@/lib/i18n/client';
import { playSound } from '@/lib/sound';
import { cn } from '@/lib/utils/cn';
import { Picto, type Enamel, type PictoName } from './pictos';

/** Durée d'affichage d'une séance au tableau */
const SESSION_MS = 3200;

export interface HeroSession {
  /** YYYY-MM-DD, jour de bourse jouable */
  date: string;
  label: string;
}

interface HeroProps {
  eyebrow: string;
  title: string;
  tagline: string;
  /** Sous-titre de période, déjà rempli (« Rejouez la course aux valeurs, de 2015 à 2026 ») */
  period: string;
  /** Précision sous le sous-titre (nombre d'années, de valeurs) */
  periodDetail: string;
  ctaPrimary: string;
  ctaSecondary: string;
  signupHref: string;
  loginHref: string;
  bellLabel: string;
  boardTitle: string;
  screenshotAlt: string;
  sessions: HeroSession[];
  chips: Array<{ picto: PictoName; enamel: Enamel; label: string }>;
}

function BellIcon() {
  return (
    <svg viewBox="0 0 120 130" className="h-full w-full" aria-hidden="true">
      <rect x="44" y="4" width="32" height="10" rx="3" fill="currentColor" opacity="0.8" />
      <rect x="56" y="12" width="8" height="10" fill="currentColor" opacity="0.8" />
      <path
        d="M60 20 C38 20 30 38 30 62 C30 84 24 96 12 106 L108 106 C96 96 90 84 90 62 C90 38 82 20 60 20 Z"
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeWidth="4"
      />
      {[44, 58, 72].map((y) => (
        <path
          key={y}
          d={`M${36 - (y - 44) / 6} ${y} Q60 ${y + 6} ${84 + (y - 44) / 6} ${y}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          opacity="0.6"
        />
      ))}
      <path d="M12 106 L108 106 L104 112 L16 112 Z" fill="currentColor" />
      <line x1="60" y1="96" x2="60" y2="116" stroke="currentColor" strokeWidth="3" />
      <circle cx="60" cy="121" r="7" fill="currentColor" />
    </svg>
  );
}

/**
 * Capture de l'écran de jeu : version téléphone sous 1024 px (le seuil du jeu lui-même,
 * game-view.tsx), version ordinateur au-dessus. Une seule image téléchargée.
 * Captures : partie de démonstration au 9 novembre 2020 (annonce du vaccin Pfizer).
 */
function GameScreenshot({ alt }: { alt: string }) {
  const common = { alt, fetchPriority: 'high' as const, loading: 'eager' as const };
  const {
    props: { srcSet: deskSrcSet },
  } = getImageProps({ ...common, src: '/landing/ecran-jeu-bureau.webp', width: 1600, height: 1231, sizes: '55vw' });
  const { props: mobile } = getImageProps({
    ...common,
    src: '/landing/ecran-jeu-mobile.webp',
    width: 780,
    height: 1688,
    sizes: '(min-width: 640px) 19rem, 72vw',
  });

  return (
    <picture>
      <source media="(min-width: 1024px)" srcSet={deskSrcSet} sizes="55vw" width={1600} height={1231} />
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- art direction : alt fourni par getImageProps */}
      <img {...mobile} className="block h-auto w-full rounded-[1.7rem] lg:rounded" />
    </picture>
  );
}

export function Hero(props: HeroProps) {
  const { m } = useI18n();
  const [ring, setRing] = useState(0);
  const [index, setIndex] = useState(0);

  // La cloche ouvre la séance : son seulement si le navigateur l'autorise déjà
  // (le visiteur a interagi avec le site), sinon l'animation suffit
  useEffect(() => {
    const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
    if (activation?.hasBeenActive) {
      const timer = window.setTimeout(() => playSound('bell', 0.7), 700);
      return () => window.clearTimeout(timer);
    }
  }, []);

  // Le tableau fait défiler les séances en boucle (fixe si mouvement réduit)
  useEffect(() => {
    if (props.sessions.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % props.sessions.length), SESSION_MS);
    return () => window.clearInterval(timer);
  }, [props.sessions.length]);

  const ringBell = () => {
    playSound('bell');
    window.setTimeout(() => playSound('flaps', 0.6), 450);
    setRing((value) => value + 1);
    setIndex((value) => (value + 1) % Math.max(props.sessions.length, 1));
  };

  const session = props.sessions[index];
  const day = session ? new Date(`${session.date}T00:00:00Z`) : null;
  const flaps = day
    ? [String(day.getUTCDate()).padStart(2, '0'), m.game.solari.months[day.getUTCMonth()], String(day.getUTCFullYear())]
    : [];

  return (
    <section className="relative isolate overflow-hidden pb-16 pt-28 md:pb-24 md:pt-32">
      {/* Fond : rosace guillochée, halos laiton et émeraude */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-40 top-10">
          <Rosette size={900} strands={26} strokeWidth={0.3} className="animate-spin-slow text-brass/[0.06]" />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_45%,rgb(43_138_92/0.18),transparent_55%),radial-gradient(ellipse_at_20%_30%,rgb(201_164_92/0.14),transparent_55%)]" />
      </div>

      {/* Rideau d'encre, levé à l'ouverture */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 animate-curtain bg-black" />

      <div className="container mx-auto grid items-center gap-12 px-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14">
        {/* Texte */}
        <div className="text-center lg:text-left">
          <div className="flex items-center justify-center gap-4 lg:justify-start">
            <button
              type="button"
              onClick={ringBell}
              aria-label={props.bellLabel}
              title={props.bellLabel}
              className="relative h-14 w-14 shrink-0 text-brass outline-none transition-colors hover:text-brass-bright focus-visible:text-brass-bright"
            >
              {[0, 1].map((wave) => (
                <span
                  key={`${ring}-${wave}`}
                  aria-hidden="true"
                  className="absolute inset-0 animate-ring-wave rounded-full border border-brass/50"
                  style={{ animationDelay: `${(ring === 0 ? 900 : 0) + wave * 220}ms` }}
                />
              ))}
              <span
                key={ring}
                className="block h-full w-full origin-[50%_8%] animate-bell-swing"
                style={{ animationDelay: ring === 0 ? '850ms' : '0ms' }}
              >
                <BellIcon />
              </span>
            </button>
            <p className="label animate-rise-slow text-left text-brass [animation-delay:300ms]">{props.eyebrow}</p>
          </div>

          <h1 className="mt-6 animate-rise-slow font-display text-5xl font-semibold leading-[0.95] tracking-tight text-paper [animation-delay:150ms] sm:text-6xl xl:text-7xl">
            {props.title}
          </h1>
          <p className="mt-4 animate-rise-slow font-display text-2xl italic text-paper-dim [animation-delay:350ms] md:text-3xl">
            {props.tagline}
          </p>

          {/* La période jouable, bien visible */}
          <p className="mt-7 animate-rise-slow [animation-delay:500ms]">
            <span className="inline-block rounded border border-brass/40 bg-brass/10 px-4 py-2 font-display text-xl font-semibold text-brass-bright md:text-2xl">
              {props.period}
            </span>
          </p>
          <p className="mt-3 animate-rise-slow text-paper-dim [animation-delay:550ms]">{props.periodDetail}</p>

          <div className="mt-8 flex animate-rise-slow flex-col items-center gap-5 [animation-delay:650ms] sm:flex-row lg:justify-start">
            <Link
              href={props.signupHref}
              className="inline-flex h-14 items-center rounded border border-brass-bright/60 bg-brass px-9 font-label text-lg font-semibold uppercase tracking-[0.14em] text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_3px_0_#8E7034] transition-colors hover:bg-brass-bright active:translate-y-px"
            >
              {props.ctaPrimary}
            </Link>
            <Link
              href={props.loginHref}
              className="text-paper-dim underline decoration-line-strong underline-offset-8 transition-colors hover:text-paper hover:decoration-brass"
            >
              {props.ctaSecondary}
            </Link>
          </div>

          <ul className="mt-8 flex animate-rise-slow flex-wrap justify-center gap-x-6 gap-y-3 [animation-delay:800ms] lg:justify-start">
            {props.chips.map((chip) => (
              <li key={chip.label} className="flex items-center gap-2.5 text-sm text-paper">
                <Picto name={chip.picto} enamel={chip.enamel} size="h-8 w-8" />
                {chip.label}
              </li>
            ))}
          </ul>
        </div>

        {/* L'écran de jeu tel que le visiteur le verra (téléphone ou ordinateur), et le tableau des séances */}
        <div className="relative mx-auto w-full max-w-2xl animate-rise-slow [animation-delay:400ms] lg:max-w-none">
          <div className="mx-auto w-[min(72%,19rem)] rotate-[1.5deg] rounded-[2.1rem] border border-brass/50 bg-ink-2 p-2 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8),0_0_0_6px_rgb(201_164_92/0.08)] lg:w-full lg:rotate-[1.2deg] lg:rounded-lg lg:bg-wood-dark">
            <GameScreenshot alt={props.screenshotAlt} />
          </div>

          {session && (
            <div
              className="absolute -bottom-8 left-1/2 w-[min(92%,26rem)] -translate-x-1/2 rounded-md border border-brass/60 bg-ink/95 px-4 py-3 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.9)] backdrop-blur sm:-left-6 sm:translate-x-0 lg:-left-10"
              aria-live="polite"
            >
              <p className="label text-[10px] text-brass">{props.boardTitle}</p>
              <div className="mt-2 flex items-center gap-3">
                <div className="flex gap-1 [perspective:400px]" aria-label={session.date}>
                  {flaps.map((value, k) => (
                    <span
                      key={`${session.date}-${k}`}
                      className="relative inline-flex h-9 min-w-[2.4ch] animate-flip-in items-center justify-center rounded-sm border border-black/60 bg-[#0A1512] px-1.5 font-label text-xl font-bold text-paper [transform-origin:50%_0]"
                      style={{ animationDelay: `${k * 60}ms` }}
                    >
                      {value}
                      <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/70" />
                    </span>
                  ))}
                </div>
                <p key={session.date} className={cn('animate-rise font-display text-lg leading-tight text-paper')}>
                  {session.label}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
