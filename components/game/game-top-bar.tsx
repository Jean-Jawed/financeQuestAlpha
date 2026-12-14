/**
 * PASTFOLIO - COMPONENT: GameTopBar
 * En-tête de l'écran de jeu, à la place de celui du site : on est dans une partie.
 * Sceau (même effet que « Quitter »), scénario et séance, aide et réglages, porte de sortie.
 * La barre reste dans la salle (encre sombre) : c'est le seuil entre le site et le jeu.
 *
 * ExitSheet : « Quitter la partie ? » ; rien n'est perdu, la feuille le rappelle,
 * puis propose le tableau de bord (choix principal), l'accueil, ou de rester.
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Seal } from '@/components/brand/logo';
import { HelpMenu } from '@/components/tutorial/help-menu';
import { Modal } from '@/components/ui/modal';
import { useI18n } from '@/lib/i18n/client';
import { cn } from '@/lib/utils/cn';

interface GameTopBarProps {
  layout: 'desk' | 'mobile';
  scenarioName: string;
  currentDate: string;
  /** Séance à jouer (séances jouées + 1) */
  session: number;
  /** Bureau : détails de la partie (titre, devise, frais) */
  details?: React.ReactNode;
}

function DoorIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13 4h6v16h-6" />
      <path d="M9 8l-4 4 4 4" />
      <path d="M5 12h11" />
    </svg>
  );
}

export function GameTopBar({ layout, scenarioName, currentDate, session, details }: GameTopBarProps) {
  const { m, f, fmt } = useI18n();
  const t = m.game.top;
  const [exit, setExit] = useState(false);
  const desk = layout === 'desk';

  return (
    <>
      <div className={cn('salle border-b border-brass-deep/70 bg-ink', desk ? 'shadow-plate' : '')}>
        <div className={cn('flex items-center', desk ? 'container mx-auto gap-5 px-4 py-2.5' : 'gap-2.5 px-3 py-2')}>
          <button
            type="button"
            onClick={() => setExit(true)}
            aria-label={t.seal}
            title={t.quitLabel}
            className="shrink-0 rounded-full transition-transform hover:scale-105"
          >
            <Seal size={desk ? 40 : 32} />
          </button>

          <div className="min-w-0 flex-1 leading-tight">
            <p className={cn('truncate font-display font-semibold italic text-paper', desk ? 'text-xl' : 'text-[15px]')}>
              {scenarioName}
            </p>
            <p className={cn('num truncate text-paper-dim', desk ? 'text-xs' : 'text-[11px]')}>
              {fmt(t.session, { date: f.date(currentDate), count: session })}
            </p>
          </div>

          {details}

          <HelpMenu withLabel={desk} className={desk ? '' : 'h-8 w-8'} />
          <button
            type="button"
            onClick={() => setExit(true)}
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-paper/30 font-label font-semibold uppercase tracking-label text-paper transition-colors hover:border-brass hover:text-brass',
              desk ? 'h-9 px-4 text-xs' : 'h-8 px-2.5 text-[11px]'
            )}
          >
            {desk ? t.quitLabel : t.quit}
            <DoorIcon />
          </button>
        </div>
      </div>

      <ExitSheet isOpen={exit} onClose={() => setExit(false)} currentDate={currentDate} session={session} />
    </>
  );
}

function ExitSheet({ isOpen, onClose, currentDate, session }: { isOpen: boolean; onClose: () => void; currentDate: string; session: number }) {
  const { m, f, fmt, href } = useI18n();
  const t = m.game.exit;
  const button = 'enamel inline-flex min-h-[48px] w-full items-center justify-center font-label text-sm font-semibold uppercase tracking-[0.12em]';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t.title} size="sm">
      <div className="space-y-5">
        <p className="flex items-start gap-3 rounded border border-line bg-ink/60 p-3 text-sm text-paper">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="mt-px shrink-0 text-gain" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M8 12.5l2.6 2.5L16 9.5" />
          </svg>
          {fmt(t.saved, { date: f.date(currentDate), count: session })}
        </p>
        <div className="space-y-2.5">
          <Link href={href('/dashboard')} className={cn(button, 'enamel-brass')}>
            {t.dashboard}
          </Link>
          <Link
            href={href('/')}
            className="flex min-h-[44px] w-full items-center justify-center rounded border border-line-strong font-label text-sm font-semibold uppercase tracking-[0.12em] text-paper transition-colors hover:border-paper"
          >
            {t.home}
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[40px] w-full items-center justify-center font-label text-xs font-semibold uppercase tracking-label text-paper-dim transition-colors hover:text-paper"
          >
            {t.stay}
          </button>
        </div>
      </div>
    </Modal>
  );
}
