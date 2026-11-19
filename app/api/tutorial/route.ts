/**
 * PASTFOLIO - API ROUTE: TUTORIAL
 * GET  /api/tutorial : état de la visite guidée et des conseils du joueur connecté
 * POST /api/tutorial : terminer, écarter, remettre à plus tard, revoir la visite ;
 *                      marquer un conseil comme lu, réafficher les conseils
 */

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { withAuth } from '@/lib/auth/middleware';
import { getApiI18n } from '@/lib/i18n/server';
import { HINT_IDS } from '@/lib/tutorial/rules';
import { applyTutorialAction, loadTutorialState } from '@/lib/tutorial/server';

const actionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('complete') }),
  z.object({ action: z.literal('skip') }),
  z.object({ action: z.literal('defer') }),
  z.object({ action: z.literal('reset') }),
  z.object({ action: z.literal('hint'), hint: z.enum(HINT_IDS) }),
  z.object({ action: z.literal('reset-hints') }),
]);

export const GET = withAuth(async (_req, { userId }) => {
  const { api } = await getApiI18n();

  try {
    const state = await loadTutorialState(userId);
    if (!state) return NextResponse.json({ error: api.unauthorized }, { status: 404 });
    return NextResponse.json({ success: true, data: state });
  } catch (error) {
    console.error('[API] Tutorial:', error);
    return NextResponse.json({ error: api.internal }, { status: 500 });
  }
});

export const POST = withAuth(async (req, { userId }) => {
  const { api } = await getApiI18n();

  try {
    const validation = actionSchema.safeParse(await req.json().catch(() => null));
    if (!validation.success) {
      return NextResponse.json({ error: api.validationFailed }, { status: 400 });
    }

    const { state, xp } = await applyTutorialAction(userId, validation.data);
    return NextResponse.json({ success: true, data: { state, xp } });
  } catch (error) {
    console.error('[API] Tutorial update:', error);
    return NextResponse.json({ error: api.internal }, { status: 500 });
  }
});
