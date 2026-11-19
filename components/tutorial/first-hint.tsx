/**
 * PASTFOLIO - COMPONENT: FirstHint
 * Conseil de premier contact : une carte ivoire, une seule fois par compte
 * (vente à découvert, marge, avance rapide, groupes). Muet tant que l'état du
 * tutoriel n'est pas lu, et pendant la visite guidée.
 */

'use client';

import { useI18n } from '@/lib/i18n/client';
import { articlePath } from '@/content/mag';
import { useTutorial } from '@/lib/tutorial/store';
import type { HintId } from '@/lib/tutorial/rules';
import { cn } from '@/lib/utils/cn';

/** Article de La Gazette pour aller plus loin */
const ARTICLES: Partial<Record<HintId, string>> = {
  short: 'vente-a-decouvert',
  margin: 'vente-a-decouvert',
};

export function FirstHint({ id, className }: { id: HintId; className?: string }) {
  const { m, href, locale } = useI18n();
  const t = m.tutorial.hints;
  const visible = useTutorial((s) => s.state !== null && s.step === null && !s.state.hintsSeen.includes(id));
  const markHint = useTutorial((s) => s.markHint);

  if (!visible) return null;

  const copy = t[id];
  const article = ARTICLES[id];

  return (
    <aside className={cn('ivory flex animate-rise gap-3 p-4', className)} aria-label={copy.title}>
      <span
        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brass-deep font-display text-sm font-bold text-ivory"
        aria-hidden
      >
        i
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-display font-semibold">{copy.title}</p>
        <p className="mt-1 text-sm leading-relaxed">{copy.body}</p>
        <div className="mt-3 flex flex-wrap items-center justify-end gap-4">
          {article && (
            <a
              href={href(articlePath(article, locale))}
              target="_blank"
              rel="noopener"
              className="text-xs text-ivory-dim underline underline-offset-2 hover:text-ivory-ink"
            >
              {t.learnMore}
            </a>
          )}
          <button
            type="button"
            onClick={() => markHint(id)}
            className="rounded border border-ivory-line px-3 py-1 font-label text-xs font-semibold uppercase tracking-label hover:bg-ivory-deep"
          >
            {t.gotIt}
          </button>
        </div>
      </div>
    </aside>
  );
}
