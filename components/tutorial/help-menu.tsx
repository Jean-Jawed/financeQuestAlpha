/**
 * PASTFOLIO - COMPONENT: HelpMenu
 * Bouton « ? » de la partie : relancer la visite guidée, réglages (sons, langue :
 * le menu du site n'est pas affiché en partie), lexique des mots du jeu, lien vers la FAQ
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Modal } from '@/components/ui/modal';
import { EnamelButton } from '@/components/machine/instruments';
import { useI18n } from '@/lib/i18n/client';
import { useTutorial } from '@/lib/tutorial/store';
import { cn } from '@/lib/utils/cn';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { SoundToggle } from '@/components/layout/sound-toggle';

/**
 * @param withLabel - « ? Aide » en plaque (bureau) ; sinon pastille « ? » seule
 */
export function HelpMenu({ className, withLabel = false }: { className?: string; withLabel?: boolean }) {
  const { m, href } = useI18n();
  const t = m.tutorial;
  const start = useTutorial((s) => s.start);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        data-tour="help"
        onClick={() => setOpen(true)}
        aria-label={t.help.button}
        title={t.help.button}
        className={cn(
          withLabel
            ? 'plate h-8 shrink-0 font-label text-xs font-semibold uppercase tracking-label'
            : 'plate !px-0 h-8 w-8 shrink-0 justify-center rounded-full font-display text-base font-bold before:hidden after:hidden',
          className
        )}
      >
        {withLabel ? (
          <>
            <span className="font-display text-sm font-bold normal-case" aria-hidden>
              ?
            </span>
            {t.help.short}
          </>
        ) : (
          '?'
        )}
      </button>

      {/* La fenêtre s'ouvre dans la peau de l'écran de jeu, même depuis l'en-tête sombre */}
      <div className="titre contents">
      <Modal isOpen={open} onClose={() => setOpen(false)} title={t.help.title} size="lg">
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-line bg-ink/40 p-4">
            <div>
              <p className="text-paper">{t.help.tourLabel}</p>
              <p className="text-xs text-paper-dim">{t.help.tourHint}</p>
            </div>
            <EnamelButton
              tone="green"
              size="sm"
              onClick={() => {
                setOpen(false);
                start();
              }}
            >
              {t.help.tour}
            </EnamelButton>
          </div>

          <section aria-labelledby="help-settings">
            <h3 id="help-settings" className="label mb-1 text-brass">
              {t.help.settings}
            </h3>
            <div className="divide-y divide-line">
              <div className="flex items-center justify-between gap-4 py-2.5">
                <span className="text-paper">{t.help.sound}</span>
                <SoundToggle withLabel />
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <span className="text-paper">{t.help.language}</span>
                <LanguageSwitcher />
              </div>
            </div>
          </section>

          <section aria-labelledby="help-lexicon">
            <h3 id="help-lexicon" className="label mb-3 text-brass">
              {t.help.lexicon}
            </h3>
            <dl className="divide-y divide-line">
              {t.lexicon.map((entry) => (
                <div key={entry.term} className="grid gap-1 py-2.5 sm:grid-cols-[11rem_1fr] sm:gap-4">
                  <dt className="font-display font-semibold text-paper">{entry.term}</dt>
                  <dd className="text-sm text-paper-dim">{entry.def}</dd>
                </div>
              ))}
            </dl>
          </section>

          <Link href={href('/faq')} target="_blank" rel="noopener" className="inline-block text-sm text-brass underline-offset-4 hover:underline">
            {t.help.faq} →
          </Link>
        </div>
      </Modal>
      </div>
    </>
  );
}
