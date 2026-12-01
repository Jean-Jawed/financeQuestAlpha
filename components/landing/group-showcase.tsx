/**
 * PASTFOLIO - LANDING: GroupShowcase
 * Section « En groupe » de la page Le jeu : le principe, ce qu'on voit des autres,
 * les deux tempos et les cinq modes, chacun avec son picto de couleur
 * (textes du jeu lui-même). L'accueil en montre un résumé (GroupTeaser).
 */

import Image from 'next/image';
import Link from 'next/link';
import { GROUP_MODES, GROUP_TEMPOS, type GroupMode, type GroupTempo } from '@/lib/game/groups';
import type { Locale } from '@/lib/i18n/config';
import { getI18n } from '@/lib/i18n/server';
import { Picto, type Enamel, type PictoName } from './pictos';

const TEMPO_PICTOS: Record<GroupTempo, { name: PictoName; enamel: Enamel }> = {
  libre: { name: 'clock', enamel: 'teal' },
  synchro: { name: 'sync', enamel: 'violet' },
};

const MODE_PICTOS: Record<GroupMode, { name: PictoName; enamel: Enamel }> = {
  sprint: { name: 'bolt', enamel: 'amber' },
  course: { name: 'flag', enamel: 'green' },
  crise: { name: 'storm', enamel: 'blue' },
  elimination: { name: 'exit', enamel: 'red' },
  duel: { name: 'swords', enamel: 'violet' },
};

export function GroupShowcase({ locale, id }: { locale: Locale; id?: string }) {
  const { ui, site, href } = getI18n(locale);
  const t = site.groupsShowcase;

  return (
    <section id={id} aria-labelledby="groups-showcase-title" className="scroll-mt-24 border-y border-line bg-ink-2">
      <div className="container mx-auto px-4 py-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <p className="label text-brass">{t.eyebrow}</p>
            <h2
              id="groups-showcase-title"
              className="mt-3 font-display text-4xl font-semibold leading-tight text-paper md:text-5xl"
            >
              {t.title}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-paper-dim">{t.text}</p>
            <p className="mt-4 flex gap-3 rounded border border-line bg-ink p-4 text-paper">
              <Picto name="shield" enamel="blue" size="h-9 w-9" />
              {t.visibility}
            </p>
            <Link
              href={href('/dashboard')}
              className="mt-8 inline-flex h-12 items-center rounded border border-brass-bright/60 bg-brass px-7 font-label text-base font-semibold uppercase tracking-[0.14em] text-ink shadow-[0_2px_0_#8E7034] transition-colors hover:bg-brass-bright"
            >
              {t.cta}
            </Link>
          </div>

          <div>
            <h3 className="label text-brass">{t.tempoTitle}</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {GROUP_TEMPOS.map((tempo) => (
                <div key={tempo} className="rounded-lg border border-line bg-ink p-5">
                  <Picto name={TEMPO_PICTOS[tempo].name} enamel={TEMPO_PICTOS[tempo].enamel} size="h-11 w-11" />
                  <p className="mt-3 font-display text-xl font-semibold text-paper">{ui.groups.tempos[tempo].name}</p>
                  <p className="mt-1.5 text-sm text-paper-dim">{ui.groups.tempos[tempo].text}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 hidden -rotate-1 overflow-hidden rounded-lg border-4 border-[#EFE6D2]/90 shadow-[0_24px_50px_-20px_rgb(0_0_0/0.85)] sm:block">
              <Image
                src="/landing/course.webp"
                alt={site.home.landing.group.imageAlt}
                width={1600}
                height={1072}
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="h-auto max-h-72 w-full object-cover"
              />
            </div>
          </div>
        </div>

        <h3 className="label mt-14 text-brass">{t.modesTitle}</h3>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {GROUP_MODES.map((mode) => (
            <li key={mode} className="rounded-lg border border-line bg-ink p-5">
              <Picto name={MODE_PICTOS[mode].name} enamel={MODE_PICTOS[mode].enamel} size="h-11 w-11" />
              <p className="mt-3 font-display text-lg font-semibold text-paper">{ui.groups.modes[mode].name}</p>
              <p className="mt-1.5 text-sm text-paper-dim">{ui.groups.modes[mode].text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
