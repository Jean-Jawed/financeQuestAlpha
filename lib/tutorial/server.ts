/**
 * PASTFOLIO - TUTORIEL : SERVEUR
 * État de la visite guidée et des conseils de premier contact (colonnes de
 * users, script 11), XP de fin de visite. Règles : ./rules.ts
 */

import { eq, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { XP } from '@/lib/xp/rules';
import { awardXp, type XpOutcome } from '@/lib/xp/server';
import { isHintId, type HintId, type TutorialState } from './rules';

export type TutorialAction =
  | { action: 'complete' }
  | { action: 'skip' }
  | { action: 'defer' }
  | { action: 'reset' }
  | { action: 'hint'; hint: HintId }
  | { action: 'reset-hints' };

export async function loadTutorialState(userId: string): Promise<TutorialState | null> {
  const [row] = await db
    .select({
      status: users.tutorialStatus,
      deferrals: users.tutorialDeferrals,
      hintsSeen: users.hintsSeen,
      experience: users.experience,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!row) return null;
  return { ...row, hintsSeen: row.hintsSeen.filter(isHintId) };
}

/**
 * Appliquer un geste du joueur
 * @returns Le nouvel état, et l'XP versée à la première visite menée jusqu'au bout
 */
export async function applyTutorialAction(
  userId: string,
  input: TutorialAction
): Promise<{ state: TutorialState | null; xp: XpOutcome | null }> {
  const where = eq(users.id, userId);
  let xp: XpOutcome | null = null;

  switch (input.action) {
    case 'complete':
      await db.update(users).set({ tutorialStatus: 'done' }).where(where);
      // Idempotent (journal xp_events) : revoir la visite ne rapporte plus rien
      xp = await awardXp(userId, [{ kind: 'tutorial', ref: 'v1', xp: XP.tutorial }]);
      break;
    case 'skip':
      // Une visite terminée le reste
      await db
        .update(users)
        .set({ tutorialStatus: sql`COALESCE(${users.tutorialStatus}, 'skipped')` })
        .where(where);
      break;
    case 'defer':
      await db
        .update(users)
        .set({ tutorialDeferrals: sql`${users.tutorialDeferrals} + 1` })
        .where(where);
      break;
    case 'reset':
      await db.update(users).set({ tutorialStatus: null, tutorialDeferrals: 0 }).where(where);
      break;
    case 'hint':
      await db
        .update(users)
        .set({
          hintsSeen: sql`CASE WHEN ${input.hint} = ANY(${users.hintsSeen}) THEN ${users.hintsSeen} ELSE array_append(${users.hintsSeen}, ${input.hint}::text) END`,
        })
        .where(where);
      break;
    case 'reset-hints':
      await db.update(users).set({ hintsSeen: sql`'{}'::text[]` }).where(where);
      break;
  }

  return { state: await loadTutorialState(userId), xp };
}
