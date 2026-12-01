/**
 * PASTFOLIO - LANDING: HowItWorks
 * Le principe du jeu en trois étapes, chacune avec son picto de couleur
 */

import Link from 'next/link';
import { Picto, type Enamel, type PictoName } from './pictos';

const STEP_PICTOS: Array<{ name: PictoName; enamel: Enamel }> = [
  { name: 'calendar', enamel: 'green' },
  { name: 'orders', enamel: 'blue' },
  { name: 'bell', enamel: 'amber' },
];

interface HowItWorksProps {
  eyebrow: string;
  title: string;
  steps: ReadonlyArray<{ title: string; text: string }>;
  /** Appel principal (s'inscrire) */
  cta?: { label: string; href: string };
  /** Lien vers la page Le jeu */
  more?: { label: string; href: string };
}

export function HowItWorks({ eyebrow, title, steps, cta, more }: HowItWorksProps) {
  return (
    <section className="container mx-auto px-4 pb-20 pt-24 md:pt-28" aria-labelledby="how-title">
      <p className="label text-center text-brass">{eyebrow}</p>
      <h2 id="how-title" className="mx-auto mt-3 max-w-2xl text-center font-display text-4xl font-semibold text-paper md:text-5xl">
        {title}
      </h2>

      <ol className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
        {/* Fil qui relie les étapes */}
        <span
          aria-hidden="true"
          className="absolute left-[16%] right-[16%] top-8 hidden border-t border-dashed border-brass/40 md:block"
        />
        {steps.map((step, index) => (
          <li key={step.title} className="relative text-center">
            <Picto
              name={STEP_PICTOS[index % STEP_PICTOS.length].name}
              enamel={STEP_PICTOS[index % STEP_PICTOS.length].enamel}
              size="h-16 w-16"
            />
            <p className="num mt-4 text-sm text-brass">{String(index + 1).padStart(2, '0')}</p>
            <h3 className="mt-1 font-display text-2xl font-semibold text-paper">{step.title}</h3>
            <p className="mx-auto mt-2 max-w-xs text-paper-dim">{step.text}</p>
          </li>
        ))}
      </ol>

      {(cta || more) && (
        <div className="mt-14 flex flex-col items-center justify-center gap-4 sm:flex-row">
          {cta && (
            <Link href={cta.href} className="inline-flex h-12 items-center rounded border border-brass-bright/60 bg-brass px-7 font-label text-base font-semibold uppercase tracking-[0.14em] text-ink shadow-[0_2px_0_#8E7034] transition-colors hover:bg-brass-bright">
              {cta.label}
            </Link>
          )}
          {more && (
            <Link href={more.href} className="inline-flex min-h-12 items-center rounded border border-brass/70 px-6 py-2 text-center font-label text-base font-semibold uppercase tracking-[0.1em] text-brass transition-colors hover:bg-brass/10 hover:text-brass-bright">
              {more.label} →
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
