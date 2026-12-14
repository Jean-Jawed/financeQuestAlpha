/**
 * PASTFOLIO - COMPONENT: SaveSlots
 * Les parties du joueur comme des emplacements de sauvegarde : la dernière
 * partie jouée en grand (« Continuer »), puis un registre où chaque ligne est
 * une partie (illustration, époque parcourue, valeur, séances, succès,
 * dernière séance), et les emplacements libres pour en ouvrir une nouvelle.
 * Volontairement sans noyer ni moulure : c'est l'écran de jeu qui a la machine.
 */

'use client';

import { useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n/client';
import { getScenario, type ScenarioId } from '@/lib/game/scenarios';
import { CRISIS_PRESETS, type CrisisPresetId, type GroupMode, type GroupTempo } from '@/lib/game/groups';
import { CRISIS_VISUALS, SCENARIO_VISUALS, type Visual } from '@/lib/game/visuals';
import { cn } from '@/lib/utils/cn';
import type { GameWithStats } from '@/types/game';

// ==========================================
// TYPES
// ==========================================

export interface SlotGroup {
  name: string;
  mode: GroupMode;
  tempo: GroupTempo;
}

interface SaveSlotsProps {
  games: GameWithStats[];
  /** Parties de groupe : id de la partie → groupe */
  groups: Record<string, SlotGroup>;
  maxActive: number;
  /** Dernière date de la base de prix : bout de la frise de chaque partie */
  dataEnd: string;
  /** Heure du serveur : « il y a 2 heures » identique au rendu serveur et client */
  now: string;
  /** Emplacement libre (formulaire de nouvelle partie), absent si le plafond est atteint */
  newGameSlot?: ReactNode;
  /** Emplacement libre des groupes (organiser une partie), absent si le plafond est atteint */
  newGroupSlot?: ReactNode;
  /** Ligne « rejoindre avec un code », toujours présente */
  joinGroupSlot: ReactNode;
}

type Tone = 'brass' | 'xp';

/** Noms complets : Tailwind ne garde que les classes écrites en entier */
const TONE = {
  brass: {
    panel: 'ledger',
    tabs: 'border-brass/20',
    tabOn: 'border-brass/40 bg-brass/10 text-brass-bright',
    rule: 'from-brass/70',
  },
  xp: {
    panel: 'ledger ledger-xp',
    tabs: 'border-xp/25',
    tabOn: 'border-xp/50 bg-xp/15 text-xp-bright',
    rule: 'from-xp/80',
  },
} as const;

// ==========================================
// HELPERS
// ==========================================

const DAY = 86_400_000;

function days(from: string, to: string) {
  return (new Date(`${to}T00:00:00Z`).getTime() - new Date(`${from}T00:00:00Z`).getTime()) / DAY;
}

/** Part de la période jouable déjà parcourue (0 à 1) */
function progressOf(game: GameWithStats, dataEnd: string) {
  const total = days(game.startDate, dataEnd);
  if (total <= 0) return 1;
  return Math.min(1, Math.max(0, days(game.startDate, game.currentDate) / total));
}

/** Rendement arrondi à l'affichage (pas de « ▼ -0,00 % » pour une partie à l'équilibre) */
function roundedReturn(game: GameWithStats) {
  return Math.round(game.returnPercentage * 100) / 100 || 0;
}

/**
 * Illustration d'une partie : la crise revécue (départ exact d'un préréglage),
 * sinon, en scénario libre, la crise la plus proche de la période (moins d'un an),
 * sinon l'illustration du scénario
 */
function visualOf(game: GameWithStats): { visual: Visual; crisis?: CrisisPresetId } {
  const preset = CRISIS_PRESETS.find((p) => p.start === game.startDate);
  if (preset) {
    const crisis = preset.id as CrisisPresetId;
    return { visual: CRISIS_VISUALS[crisis], crisis };
  }
  const scenario = getScenario(game.scenario).id as ScenarioId;
  if (scenario === 'libre') {
    const nearest = CRISIS_PRESETS.map((p) => ({ id: p.id as CrisisPresetId, gap: Math.abs(days(p.start, game.startDate)) }))
      .filter((p) => p.gap <= 365)
      .sort((a, b) => a.gap - b.gap)[0];
    if (nearest) return { visual: CRISIS_VISUALS[nearest.id] };
  }
  return { visual: SCENARIO_VISUALS[scenario] };
}

// ==========================================
// COMPONENT
// ==========================================

export function SaveSlots({ games, groups, maxActive, dataEnd, now, newGameSlot, newGroupSlot, joinGroupSlot }: SaveSlotsProps) {
  const { m, fmt } = useI18n();
  const t = m.dashboard.slots;
  const isGroup = (g: GameWithStats) => Boolean(groups[g.id]);
  const activeCount = games.filter((g) => g.status !== 'completed').length;
  // Parties triées par dernière activité (serveur) : la première est celle à reprendre
  const latest = games.find((g) => g.status !== 'completed');
  // Le plafond est commun aux parties solo et de groupe
  const free = maxActive - activeCount;
  const footer = free > 0 ? fmt(t.freeSlots, { count: free, max: maxActive }) : t.full;

  return (
    <div className="space-y-12">
      {latest && (
        <section aria-labelledby="last-game-title">
          <SectionTitle id="last-game-title">{t.lastGame}</SectionTitle>
          <ContinueCard game={latest} group={groups[latest.id]} dataEnd={dataEnd} now={now} />
        </section>
      )}

      <SlotTable
        id="slots-title"
        title={m.dashboard.myGames}
        tone="brass"
        games={games.filter((g) => !isGroup(g))}
        groups={groups}
        dataEnd={dataEnd}
        now={now}
        footer={footer}
        slots={newGameSlot}
      />

      <SlotTable
        id="groups-title"
        title={m.groups.sectionTitle}
        intro={m.groups.sectionIntro}
        tone="xp"
        games={games.filter(isGroup)}
        groups={groups}
        dataEnd={dataEnd}
        now={now}
        footer={footer}
        slots={
          <>
            {newGroupSlot}
            {joinGroupSlot}
          </>
        }
      />
    </div>
  );
}

// ==========================================
// UN REGISTRE : ONGLETS, LIGNES, EMPLACEMENTS LIBRES
// ==========================================

function SlotTable({
  id,
  title,
  intro,
  tone,
  games,
  groups,
  dataEnd,
  now,
  footer,
  slots,
}: {
  id: string;
  title: string;
  intro?: string;
  tone: Tone;
  games: GameWithStats[];
  groups: Record<string, SlotGroup>;
  dataEnd: string;
  now: string;
  /** Pied de l'onglet « En cours » : places restantes ou registre plein */
  footer: string;
  /** Lignes d'action sous les parties en cours (emplacement libre, rejoindre…) */
  slots?: ReactNode;
}) {
  const { m } = useI18n();
  const t = m.dashboard.slots;
  const style = TONE[tone];
  const active = games.filter((g) => g.status !== 'completed');
  const archived = games.filter((g) => g.status === 'completed');
  const [tab, setTab] = useState<'active' | 'archive'>('active');
  const shown = tab === 'active' ? active : archived;

  return (
    <section aria-labelledby={id}>
      <SectionTitle id={id} rule={style.rule}>
        {title}
      </SectionTitle>
      {intro && <p className="-mt-2 mb-4 text-paper-dim drop-shadow-[0_1px_4px_rgb(0_0_0_/_0.8)]">{intro}</p>}

      <div className={cn(style.panel, 'overflow-hidden')}>
        {/* Onglets : en cours / archives */}
        <div role="tablist" className={cn('flex items-end gap-1 border-b px-3 pt-3 sm:px-5', style.tabs)}>
          {(
            [
              ['active', `${t.active} · ${active.length}`],
              ['archive', `${t.archive} · ${archived.length}`],
            ] as const
          ).map(([tabId, label]) => (
            <button
              key={tabId}
              type="button"
              role="tab"
              aria-selected={tab === tabId}
              onClick={() => setTab(tabId)}
              className={cn(
                '-mb-px rounded-t-md border border-b-0 px-4 py-2.5 font-label text-xs font-semibold uppercase tracking-label transition-colors',
                tab === tabId ? style.tabOn : 'border-transparent text-paper-dim hover:text-paper'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* En-têtes de colonnes (grand écran), seulement s'il y a des parties */}
        {shown.length > 0 && (
          <div
            aria-hidden="true"
            className="slot-grid hidden gap-x-4 border-b border-line px-5 py-2.5 font-label text-[10px] font-semibold uppercase tracking-label text-paper-faint lg:grid"
          >
            <span />
            <span>{t.columns.game}</span>
            <span>{t.columns.era}</span>
            <span className="text-right">{t.columns.value}</span>
            <span className="text-right">{t.columns.sessions}</span>
            <span className="text-right">{t.columns.achievements}</span>
            <span className="text-right">{t.columns.last}</span>
            <span />
          </div>
        )}

        <ol className="divide-y divide-line">
          {shown.map((game) => (
            <SlotRow key={game.id} game={game} group={groups[game.id]} dataEnd={dataEnd} now={now} tone={tone} />
          ))}
          {tab === 'active' && slots}
        </ol>

        {/* Pied : places restantes, ou registre plein, ou archives vides */}
        <p className="border-t border-line px-5 py-3 text-xs text-paper-dim">
          {tab === 'archive' ? (archived.length === 0 ? t.archiveEmpty : null) : footer}
        </p>
      </div>
    </section>
  );
}

/** Grand titre de section, lisible sur le fond illustré */
export function SectionTitle({ id, children, rule = 'from-brass/70' }: { id: string; children: ReactNode; rule?: string }) {
  return (
    <div className="mb-4 flex items-center gap-4">
      <h2
        id={id}
        className="shrink-0 font-display text-3xl font-semibold text-paper drop-shadow-[0_2px_8px_rgb(0_0_0_/_0.8)] sm:text-4xl"
      >
        {children}
      </h2>
      <span aria-hidden="true" className={cn('h-px flex-1 bg-gradient-to-r to-transparent', rule)} />
    </div>
  );
}

// ==========================================
// « CONTINUER » : LA DERNIÈRE PARTIE JOUÉE
// ==========================================

function ContinueCard({ game, group, dataEnd, now }: { game: GameWithStats; group?: SlotGroup; dataEnd: string; now: string }) {
  const { m, f, fmt, href } = useI18n();
  const t = m.dashboard.slots;
  const { visual } = visualOf(game);
  const ret = roundedReturn(game);
  const up = ret >= 0;

  // La partie à reprendre est déjà un titre clair : le seuil entre la salle et l'écran de jeu
  return (
    <div className="titre contents">
    <article className="ledger group relative flex flex-col overflow-hidden sm:flex-row">
      <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden sm:aspect-auto sm:w-[42%]">
        <Image
          src={visual.image}
          alt=""
          fill
          priority
          sizes="(min-width: 640px) 42vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          style={visual.focus ? { objectPosition: visual.focus } : undefined}
        />
        {/* Fondu vers le panneau */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:via-transparent sm:to-ink/70" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-4 p-5 sm:p-7">
        <div>
          <GameTitle game={game} group={group} className="text-2xl sm:text-3xl" />
          <GameSubtitle game={game} group={group} className="mt-1" />
        </div>

        <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
          <div>
            <p className="num text-3xl font-semibold text-paper sm:text-4xl">{f.currency(game.totalValue, game.currency)}</p>
            <p className={cn('num mt-1 text-sm font-semibold', up ? 'text-gain' : 'text-loss')}>
              {up ? '▲ ' : '▼ '}
              {f.percent(ret, 2)}
            </p>
          </div>
          <dl className="text-sm text-paper-dim">
            <dt className="sr-only">{t.columns.era}</dt>
            <dd className="num">{fmt(t.inGame, { date: f.date(game.currentDate) })}</dd>
            <dt className="sr-only">{t.columns.last}</dt>
            <dd>{fmt(t.lastPlayed, { ago: f.ago(game.updatedAt, now) })}</dd>
          </dl>
        </div>

        <Progress game={game} dataEnd={dataEnd} className="max-w-md" />

        <Link
          href={href(`/game/${game.id}`)}
          className="enamel enamel-brass enamel-stretched inline-flex min-h-[44px] items-center justify-center gap-2 self-start px-6 font-label text-sm font-semibold uppercase tracking-[0.12em] after:absolute after:inset-0 after:content-['']"
        >
          {t.resume}
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
    </div>
  );
}

// ==========================================
// UNE LIGNE DU REGISTRE
// ==========================================

function SlotRow({
  game,
  group,
  dataEnd,
  now,
  tone = 'brass',
}: {
  game: GameWithStats;
  group?: SlotGroup;
  dataEnd: string;
  now: string;
  tone?: Tone;
}) {
  const { m, f, fmt, href } = useI18n();
  const t = m.dashboard.slots;
  const { visual } = visualOf(game);
  const ended = game.status === 'completed';
  const ret = roundedReturn(game);
  const up = ret >= 0;
  const last = ended && game.endedAt ? game.endedAt : game.updatedAt;

  return (
    <li
      className={cn(
        'group relative transition-colors',
        tone === 'xp' ? 'hover:bg-xp/[0.08] focus-within:bg-xp/[0.08]' : 'hover:bg-brass/[0.07] focus-within:bg-brass/[0.07]'
      )}
    >
      <div className="slot-grid grid items-center gap-x-4 gap-y-2 px-3 py-3 sm:px-5">
        {/* Vignette */}
        <div
          className={cn(
            'relative row-span-2 h-14 w-20 overflow-hidden rounded border sm:h-16 sm:w-24 lg:row-span-1',
            tone === 'xp' ? 'border-xp/40' : 'border-brass/25'
          )}
        >
          <Image
            src={visual.image}
            alt=""
            fill
            sizes="96px"
            className={cn('object-cover transition-transform duration-300 group-hover:scale-110', ended && 'grayscale-[60%]')}
            style={visual.focus ? { objectPosition: visual.focus } : undefined}
          />
        </div>

        {/* Partie */}
        <div className="min-w-0">
          <Link
            href={href(`/game/${game.id}`)}
            className="block font-display text-base font-semibold leading-snug text-paper after:absolute after:inset-0 after:content-[''] group-hover:text-brass-bright sm:text-lg"
          >
            <GameTitle game={game} group={group} as="span" className="line-clamp-2 lg:line-clamp-1" />
          </Link>
          <GameSubtitle game={game} group={group} />
        </div>

        {/* Époque : date en jeu et frise de la période */}
        <div className="min-w-0 max-lg:col-start-2 max-lg:row-start-2">
          <p className="num truncate text-sm text-paper">
            <span className="sm:hidden">{f.dateShort(game.currentDate)}</span>
            <span className="max-sm:hidden">{f.date(game.currentDate)}</span>
          </p>
          <Progress game={game} dataEnd={dataEnd} compact />
        </div>

        {/* Valeur */}
        <div className="text-right max-lg:col-start-3 max-lg:row-start-1">
          <p className="num whitespace-nowrap text-base font-semibold text-paper">{f.currency(game.totalValue, game.currency)}</p>
          <p className={cn('num whitespace-nowrap text-xs font-semibold', up ? 'text-gain' : 'text-loss')}>
            {up ? '▲ ' : '▼ '}
            {f.percent(ret, 2)}
          </p>
        </div>

        {/* Séances et succès (grand écran) */}
        <p className="num hidden text-right text-sm text-paper lg:block">{game.sessionsPlayed}</p>
        <p className="num hidden text-right text-sm text-brass-bright lg:block">{game.achievementsUnlocked}</p>

        {/* Dernière séance */}
        <p className="whitespace-nowrap text-right text-xs text-paper-dim max-lg:col-start-3 max-lg:row-start-2 lg:text-sm">
          {ended ? fmt(t.endedOn, { ago: f.ago(last, now) }) : f.ago(last, now)}
        </p>

        <span aria-hidden="true" className="hidden text-right text-brass transition-transform group-hover:translate-x-1 lg:block">
          →
        </span>
      </div>
    </li>
  );
}

// ==========================================
// PIÈCES COMMUNES
// ==========================================

function GameTitle({
  game,
  group,
  className,
  as: Tag = 'h3',
}: {
  game: GameWithStats;
  group?: SlotGroup;
  className?: string;
  as?: 'h3' | 'span';
}) {
  const { m, f, fmt } = useI18n();
  const { crisis } = visualOf(game);
  const title = group ? group.name : crisis ? m.groups.crises[crisis] : fmt(m.dashboard.slots.fromDate, { date: f.date(game.startDate) });
  return <Tag className={cn('block font-display font-semibold text-paper', className)}>{title}</Tag>;
}

function GameSubtitle({ game, group, className }: { game: GameWithStats; group?: SlotGroup; className?: string }) {
  const { m, fmt } = useI18n();
  const scenario = getScenario(game.scenario);
  const scenarioName = (m.scenarios[scenario.id as keyof typeof m.scenarios] as { name: string }).name;
  const serial = game.id.replace(/-/g, '').slice(0, 8).toUpperCase();

  return (
    <p className={cn('label truncate text-[10px]', className)}>
      {group ? (
        <span className="text-xp-bright">
          {m.groups.badge} · {m.groups.modes[group.mode].name} · {m.groups.tempos[group.tempo].name}
        </span>
      ) : (
        <>
          <span className="text-brass-bright">{scenarioName}</span>
          <span className="max-sm:hidden"> · {fmt(m.dashboard.gameCard.serial, { serial })}</span> · {game.currency}
        </>
      )}
    </p>
  );
}

/** Frise de la période jouable : départ → aujourd'hui en jeu → fin des cours */
function Progress({ game, dataEnd, compact = false, className }: { game: GameWithStats; dataEnd: string; compact?: boolean; className?: string }) {
  const { m, fmt } = useI18n();
  const ratio = progressOf(game, dataEnd);
  const start = game.startDate.slice(0, 4);
  const end = dataEnd.slice(0, 4);

  return (
    <div className={cn('flex items-center gap-2', compact ? 'mt-1' : '', className)}>
      {!compact && <span className="num text-[11px] text-paper-faint">{start}</span>}
      <div
        className={cn('relative flex-1 overflow-hidden rounded-full bg-paper/10', compact ? 'h-1' : 'h-1.5')}
        role="img"
        aria-label={fmt(m.dashboard.slots.progress, { start, end })}
      >
        <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-brass-deep to-brass-bright" style={{ width: `${ratio * 100}%` }} />
      </div>
      {!compact && <span className="num text-[11px] text-paper-faint">{end}</span>}
    </div>
  );
}
