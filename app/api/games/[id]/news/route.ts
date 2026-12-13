/**
 * PASTFOLIO - API ROUTE: LES NOUVELLES DU MONDE
 * GET /api/games/[id]/news : édition de la séance courante (manchette, une du jour)
 *   ?since=AAAA-MM-JJ : séance de départ d'une avance rapide (nombre de nouvelles sautées)
 * GET /api/games/[id]/news?view=archive : archives depuis la semaine avant le début de la partie
 *
 * La séance de référence est toujours celle de la partie en base, jamais une date
 * envoyée par le client : aucune nouvelle future ne peut sortir.
 */

import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { withAuth, requireOwnership } from '@/lib/auth/middleware';
import { db } from '@/lib/db';
import { games } from '@/lib/db/schema';
import { getNewsArchive, getNewsEdition } from '@/lib/news/server';
import { getApiI18n } from '@/lib/i18n/server';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const GET = withAuth(async (req, { userId }, context: { params: Promise<{ id: string }> }) => {
  const { api, locale } = await getApiI18n();

  try {
    const { id: gameId } = await context.params;
    const game = await db.query.games.findFirst({ where: eq(games.id, gameId) });
    if (!game) return NextResponse.json({ error: api.gameNotFound }, { status: 404 });
    await requireOwnership(userId, game.userId);

    const ref = { currentDate: game.currentDate, startDate: game.startDate, scenario: game.scenario };
    const params = new URL(req.url).searchParams;

    if (params.get('view') === 'archive') {
      return NextResponse.json({ success: true, data: await getNewsArchive(ref, locale) });
    }

    const since = params.get('since');
    const edition = await getNewsEdition(ref, locale, since && ISO_DATE.test(since) ? since : null);
    return NextResponse.json({ success: true, data: edition });
  } catch (error) {
    if (error instanceof Error && error.message === 'Forbidden: You do not own this resource') {
      return NextResponse.json({ error: api.forbidden }, { status: 403 });
    }
    console.error('[API] News:', error);
    return NextResponse.json({ error: api.internal }, { status: 500 });
  }
});
