/**
 * PASTFOLIO - COMPONENT: HelpMenu
 * Bouton « ? » de la partie : relancer la visite guidée, lexique des mots du
 * jeu, lien vers la FAQ
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Modal } from '@/components/ui/modal';
import { EnamelButton } from '@/components/machine/instruments';
import { useI18n } from '@/lib/i18n/client';
import { useTutorial } from '@/lib/tutorial/store';
import { cn } from '@/lib/utils/cn';

export function HelpMenu({ className }: { className?: string }) {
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
          'plate !px-0 h-8 w-8 shrink-0 justify-center rounded-full font-display text-base font-bold before:hidden after:hidden',
          className
        )}
      >
        ?
      </button>

      <Modal isOpen={open} onClose={() => setOpen(false)} title={t.help.title} size="lg">
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-line bg-ink/40 p-4">
            <div>
              <p className="text-paper">{t.help.tour}</p>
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

          <Link href={href('/faq')} className="inline-block text-sm text-brass underline-offset-4 hover:underline">
            {t.help.faq} →
          </Link>
        </div>
      </Modal>
    </>
  );
}
