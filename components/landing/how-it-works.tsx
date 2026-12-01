/**
 * PASTFOLIO - LANDING: HowItWorks
 * Le principe du jeu en trois étapes, chacune avec son picto de couleur
 */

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
}

export function HowItWorks({ eyebrow, title, steps }: HowItWorksProps) {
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
    </section>
  );
}
