/**
 * PASTFOLIO - LANDING: GroupTeaser
 * Les parties de groupe, en bref : une grande illustration en couleur (course de
 * sulkies, Currier & Ives, 1893), trois points en pictos et un appel.
 * Le détail des modes et des tempos reste sur la page Le jeu (GroupShowcase).
 */

import Image from 'next/image';
import Link from 'next/link';
import { Picto, type Enamel, type PictoName } from './pictos';

const POINT_PICTOS: Array<{ name: PictoName; enamel: Enamel }> = [
  { name: 'users', enamel: 'violet' },
  { name: 'chat', enamel: 'teal' },
  { name: 'trophy', enamel: 'amber' },
];

interface GroupTeaserProps {
  eyebrow: string;
  title: string;
  text: string;
  points: ReadonlyArray<{ title: string; text: string }>;
  imageAlt: string;
  cta: string;
  ctaHref: string;
  more: string;
  moreHref: string;
}

export function GroupTeaser(props: GroupTeaserProps) {
  return (
    <section className="relative isolate overflow-hidden border-y border-line bg-ink-2" aria-labelledby="group-title">
      <div className="container mx-auto grid items-center gap-10 px-4 py-20 lg:grid-cols-2 lg:gap-16">
        <figure className="relative order-last lg:order-first">
          <div className="-rotate-1 overflow-hidden rounded-lg border-4 border-[#EFE6D2]/90 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.85)]">
            <Image
              src="/landing/course.webp"
              alt={props.imageAlt}
              width={1600}
              height={1072}
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="h-auto w-full"
            />
          </div>
        </figure>

        <div>
          <p className="label text-brass">{props.eyebrow}</p>
          <h2 id="group-title" className="mt-2 font-display text-4xl font-semibold leading-tight text-paper md:text-5xl">
            {props.title}
          </h2>
          <p className="mt-4 text-lg text-paper-dim">{props.text}</p>

          <ul className="mt-8 space-y-5">
            {props.points.map((point, index) => (
              <li key={point.title} className="flex gap-4">
                <Picto
                  name={POINT_PICTOS[index % POINT_PICTOS.length].name}
                  enamel={POINT_PICTOS[index % POINT_PICTOS.length].enamel}
                  size="h-12 w-12"
                />
                <div>
                  <p className="font-display text-xl font-semibold text-paper">{point.title}</p>
                  <p className="text-paper-dim">{point.text}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-wrap items-center gap-6">
            <Link
              href={props.ctaHref}
              className="inline-flex h-12 items-center rounded border border-brass-bright/60 bg-brass px-7 font-label text-base font-semibold uppercase tracking-[0.14em] text-ink shadow-[0_2px_0_#8E7034] transition-colors hover:bg-brass-bright"
            >
              {props.cta}
            </Link>
            <Link
              href={props.moreHref}
              className="text-paper-dim underline decoration-line-strong underline-offset-8 transition-colors hover:text-paper hover:decoration-brass"
            >
              {props.more}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
