/**
 * PASTFOLIO - PAGE: Dashboard
 * /[locale]/dashboard
 */

import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSessionState } from '@/lib/auth/session';
import Image from 'next/image';
import { PlayerStrip } from '@/components/dashboard/player-strip';
import { SaveSlots, type SlotGroup } from '@/components/dashboard/save-slots';
import { CreateGameCard } from '@/components/dashboard/create-game-card';
import { CRISIS_PRESETS } from '@/lib/game/groups';
import { CreateGroupCard } from '@/components/groups/create-group-card';
import { JoinGroupCard } from '@/components/groups/join-group-card';
import { groupsByGame } from '@/lib/game/group-server';
import { db } from '@/lib/db';
import { games as gamesTable } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { calculatePortfolio } from '@/lib/game/calculations';
import { getUnlockedAchievements } from '@/lib/game/achievements';
import { getRemainingDays } from '@/lib/game/next-day';
import { getPriceCoverage } from '@/lib/market/calendar';
import { ProfileMissing } from '@/components/dashboard/profile-missing';
import { ProfileReminder } from '@/components/dashboard/profile-reminder';
import { InstallCard } from '@/components/pwa/install';
import { loadProfile } from '@/lib/profile/server';
import { getI18n, resolveLocale } from '@/lib/i18n/server';
import { pageMetadata } from '@/lib/seo';
import { latestStartDate } from '@/lib/game/scenarios';
import { MAX_ACTIVE_GAMES } from '@/lib/game/validations';
import type { GameWithStats } from '@/types/game';

// ==========================================
// CONFIG - Force dynamic rendering
// ==========================================

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { site } = getI18n(locale);
  return pageMetadata({ locale, path: '/dashboard', title: site.seo.dashboardTitle, noindex: true });
}

// ==========================================
// PAGE
// ==========================================

export default async function DashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  /** ?crise= : arrivée depuis « Revivre cette crise » (accueil) */
  searchParams: Promise<{ crise?: string }>;
}) {
  const { ui, fmt, href } = getI18n(await resolveLocale(params));
  const { crise } = await searchParams;
  const initialCrisis = CRISIS_PRESETS.find((preset) => preset.id === crise)?.id;

  // Auth déjà vérifiée par le proxy
  const session = await getSessionState();

  if (session.status === 'anonymous') {
    redirect(href('/login'));
  }

  // Compte Supabase Auth sans profil : afficher un message au lieu de
  // rediriger vers /login (qui renverrait ici : boucle de redirection)
  if (session.status === 'no-profile') {
    return <ProfileMissing />;
  }

  const user = session.user;
  // Préférences du profil : devise de jeu présélectionnée à la création
  const profile = await loadProfile(user.id);
  const preferredCurrency = profile?.preferredCurrency ?? undefined;

  // Plage de dates jouable (base prix) : bornes du sélecteur de date, avec assez
  // de séances devant soi pour pouvoir prendre sa retraite
  const coverage = await getPriceCoverage();
  const lastStartDate = latestStartDate(coverage.end);

  // Fetch games directement depuis la DB (pas d'API)
  let games: GameWithStats[] = [];
  let groupOf: Awaited<ReturnType<typeof groupsByGame>> = new Map();
  let gamesPlayed = 0;
  let achievementsTotal = 0;

  try {
    const userGames = await db.query.games.findMany({
      where: eq(gamesTable.userId, user.id),
      orderBy: (gamesTable, { desc }) => [desc(gamesTable.updatedAt)],
    });

    groupOf = await groupsByGame(user.id);

    games = await Promise.all(
      userGames.map(async (game) => {
        // Partie terminée : valeur et rendement finaux enregistrés, pas de valorisation
        const ended = game.status === 'completed';
        const [portfolio, achievements] = await Promise.all([
          ended ? null : calculatePortfolio(game.id, game.currentDate),
          getUnlockedAchievements(game.id),
        ]);
        const remainingDays = getRemainingDays(game.currentDate, coverage.end);

        return {
          ...game,
          portfolioValue: portfolio?.portfolioValueLong || 0,
          shortPositionsPnl: portfolio?.shortPositionsPnl || 0,
          totalValue: ended
            ? parseFloat(game.finalValue ?? game.currentBalance)
            : portfolio?.totalValue || parseFloat(game.currentBalance),
          returnPercentage: ended ? parseFloat(game.finalReturn ?? '0') : portfolio?.returnPercentage || 0,
          score: portfolio?.score || 0,
          achievementsUnlocked: achievements.length,
          remainingDays,
        } as GameWithStats;
      })
    );

    gamesPlayed = games.length;
    achievementsTotal = games.reduce((sum, g) => sum + g.achievementsUnlocked, 0);
  } catch (error) {
    console.error('[Dashboard] Error loading games:', error);
  }

  const activeGames = games.filter((g) => g.status === 'active').length;
  const bestReturn = games.length > 0 ? Math.max(...games.map((g) => g.returnPercentage)) : null;
  // Groupe de chaque partie de groupe (objet simple pour le composant client)
  const slotGroups: Record<string, SlotGroup> = Object.fromEntries(
    [...groupOf].map(([gameId, group]) => [gameId, { name: group.name, mode: group.mode, tempo: group.tempo }])
  );

  return (
    // isolate : contexte d'empilement propre, le fond (-z-10) passe devant celui du body
    <div className="relative isolate">
      {/* Fond : la corbeille vers 1900 (illustration générée), floutée et assombrie,
          pour qu'on sache d'un coup d'œil qu'on n'est pas dans une partie */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <Image src="/dashboard/fond-bourse.webp" alt="" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/30 via-ink/55 to-ink/90" />
      </div>

      <div className="container mx-auto px-4 py-8 sm:py-10">
        <div className="space-y-10">
          <PlayerStrip
            name={user.name}
            avatarId={user.avatarId}
            xpTotal={user.xpTotal}
            motto={profile?.motto ?? null}
            gamesPlayed={gamesPlayed}
            achievementsUnlocked={achievementsTotal}
            bestReturn={bestReturn}
          />

          {!user.onboardingDone && <ProfileReminder name={user.name} avatarId={user.avatarId} />}

          <InstallCard />

          {/* Arrivée par « Revivre cette crise » alors que le plafond de parties est atteint */}
          {initialCrisis && activeGames >= MAX_ACTIVE_GAMES && (
            <p role="status" className="ledger px-4 py-3 text-paper">
              {fmt(ui.dashboard.crisisLimit, { crisis: ui.groups.crises[initialCrisis], max: MAX_ACTIVE_GAMES })}
            </p>
          )}

          <SaveSlots
            games={games}
            groups={slotGroups}
            maxActive={MAX_ACTIVE_GAMES}
            dataEnd={coverage.end}
            now={new Date().toISOString()}
            newGameSlot={
              activeGames < MAX_ACTIVE_GAMES ? (
                <CreateGameCard
                  minDate={coverage.start}
                  maxDate={lastStartDate}
                  dataEnd={coverage.end}
                  isFirst={gamesPlayed === 0}
                  defaultCurrency={preferredCurrency}
                  initialCrisis={initialCrisis}
                />
              ) : undefined
            }
          />

          {/* Parties de groupe : organiser, ou rejoindre avec un code */}
          <section aria-labelledby="groups-title">
            <div className="mb-5">
              <h2 id="groups-title" className="font-display text-2xl font-semibold text-paper">
                {ui.groups.sectionTitle}
              </h2>
              <p className="mt-1 text-paper-dim">{ui.groups.sectionIntro}</p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {activeGames < MAX_ACTIVE_GAMES && (
                <CreateGroupCard minDate={coverage.start} maxDate={lastStartDate} dataEnd={coverage.end} defaultCurrency={preferredCurrency} />
              )}
              <JoinGroupCard />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
