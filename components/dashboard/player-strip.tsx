/**
 * PASTFOLIO - COMPONENT: PlayerStrip
 * Bandeau du joueur en tête du tableau de bord : médaillon, pseudo, devise,
 * niveau, et les chiffres de carrière sur une ligne. Remplace la grande fiche
 * en noyer (réservée désormais à l'écran de jeu).
 */

'use client';

import Link from 'next/link';
import { Medallion, XpTube } from '@/components/machine/instruments';
import { useAuth } from '@/hooks/use-auth';
import { useI18n } from '@/lib/i18n/client';
import { cn } from '@/lib/utils/cn';

interface PlayerStripProps {
  name: string;
  avatarId: string | null;
  /** XP lue par le serveur (l'en-tête la met ensuite à jour en direct) */
  xpTotal: number;
  motto: string | null;
  gamesPlayed: number;
  achievementsUnlocked: number;
  /** Meilleur rendement parmi les parties (null : aucune partie) */
  bestReturn: number | null;
}

export function PlayerStrip({ name, avatarId, xpTotal, motto, gamesPlayed, achievementsUnlocked, bestReturn }: PlayerStripProps) {
  const { m, f, href } = useI18n();
  const t = m.dashboard.welcome;
  const { user } = useAuth();
  const xp = Math.max(user?.xpTotal ?? 0, xpTotal);

  const stats = [
    { label: t.games, value: String(gamesPlayed), tone: 'text-paper' },
    { label: t.achievements, value: String(achievementsUnlocked), tone: 'text-brass-bright' },
    {
      label: t.bestReturn,
      value: bestReturn === null ? '—' : `${bestReturn > 0 ? '▲ ' : bestReturn < 0 ? '▼ ' : ''}${f.percent(bestReturn, 1)}`,
      tone: bestReturn === null ? 'text-paper-dim' : bestReturn >= 0 ? 'text-gain' : 'text-loss',
    },
  ];

  return (
    <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6" aria-label={t.register}>
      <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-5">
        <Link href={href('/profile')} aria-label={m.nav.profile} className="shrink-0 transition-transform hover:scale-[1.03]">
          <Medallion avatarId={avatarId} name={name} xpTotal={xp} size={84} />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-2xl font-semibold text-paper drop-shadow-[0_2px_6px_rgb(0_0_0_/_0.7)] sm:text-3xl">
            {name}
          </h1>
          {motto && <p className="truncate font-display italic text-paper-dim drop-shadow-[0_1px_4px_rgb(0_0_0_/_0.8)]">« {motto} »</p>}
          <XpTube xpTotal={xp} className="mt-2 max-w-sm" />
        </div>
      </div>

      <dl className="ledger grid shrink-0 grid-cols-3 divide-x divide-line">
        {stats.map((stat) => (
          <div key={stat.label} className="min-w-0 px-2 py-2.5 text-center sm:px-5">
            <dt className="label truncate text-[9px] sm:text-[10px]">{stat.label}</dt>
            <dd className={cn('num mt-0.5 whitespace-nowrap text-lg font-semibold sm:text-xl', stat.tone)}>{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
