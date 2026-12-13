/**
 * PASTFOLIO - LES NOUVELLES DU MONDE : lecture côté serveur
 * Table `news` du projet A (script SQL 12, remplie par scripts/import-news.mjs).
 *
 * Règle d'or : rien après la séance courante de la partie ne quitte le serveur.
 * L'édition du jour couvre ]séance précédente, séance courante] ; les archives
 * vont de la semaine précédant le début de la partie à la séance courante.
 * Les ordres s'exécutent à la clôture : lire la nouvelle du jour avant d'agir
 * ne donne aucun coup d'avance sur les cours.
 */

import { and, asc, desc, gt, gte, lt, lte, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { news } from '@/lib/db/schema';
import { marketQuery } from '@/lib/market/db';
import { getTradingCalendar } from '@/lib/market/calendar';
import { getScenario, isAssetAllowed } from '@/lib/game/scenarios';
import type { Locale } from '@/lib/i18n/config';
import type { NewsArchive, NewsAsset, NewsEdition, NewsItem, NewsImportance, NewsType } from './types';

/** « Avant votre arrivée » : la semaine précédant le début de la partie */
export const NEWS_BEFORE_DAYS = 7;

interface GameRef {
  currentDate: string;
  startDate: string;
  scenario: string;
}

type NewsRow = typeof news.$inferSelect;

// Une du jour : importance, puis actualité financière > générale > bilan de marché, puis id
const TYPE_RANK = sql`CASE ${news.type} WHEN 2 THEN 0 WHEN 1 THEN 1 ELSE 2 END`;
const ORDER = [desc(news.importance), asc(TYPE_RANK), asc(news.id)];

function toItem(row: NewsRow, locale: Locale, assets: NewsAsset[] = []): NewsItem {
  const en = locale === 'en';
  return {
    id: row.id,
    date: row.date,
    type: row.type as NewsType,
    importance: row.importance as NewsImportance,
    title: en ? row.titleEn : row.titleFr,
    lede: en ? row.ledeEn : row.ledeFr,
    image: row.image,
    assets,
  };
}

function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Séance précédant `date` dans le calendrier du jeu (null : première séance connue) */
async function previousSession(date: string): Promise<string | null> {
  const calendar = await getTradingCalendar();
  let previous: string | null = null;
  for (const day of calendar) {
    if (day >= date) break;
    previous = day;
  }
  return previous;
}

/**
 * Actifs des nouvelles, ramenés à ceux que le joueur peut ouvrir dans ce scénario :
 * actifs actifs, autorisés par le scénario et déjà cotés à la séance courante
 */
async function playableAssets(symbols: string[], game: GameRef): Promise<Map<string, NewsAsset>> {
  const result = new Map<string, NewsAsset>();
  if (symbols.length === 0) return result;
  const scenario = getScenario(game.scenario);
  const rows = await marketQuery<{ symbol: string; name: string; type: string | null; market: string | null }>(sql`
    SELECT a.symbol, a.name, t.code AS type, m.code AS market
    FROM assets a
    LEFT JOIN asset_types t ON t.id = a.asset_type_id
    LEFT JOIN markets m ON m.id = a.market_id
    WHERE a.symbol IN ${symbols}
      AND a.is_active
      AND EXISTS (SELECT 1 FROM prices p WHERE p.asset_id = a.id AND p.date <= ${game.currentDate}::date)
  `);
  for (const row of rows) {
    if (isAssetAllowed(scenario, row.type, row.market)) result.set(row.symbol, { symbol: row.symbol, name: row.name });
  }
  return result;
}

/**
 * Édition de la séance courante
 * @param since - Séance d'où part une avance rapide : compte les nouvelles des séances sautées
 */
export async function getNewsEdition(game: GameRef, locale: Locale, since?: string | null): Promise<NewsEdition> {
  const current = game.currentDate;
  const previous = await previousSession(current);
  const archiveStart = addDays(game.startDate, -NEWS_BEFORE_DAYS);

  const rows = await db
    .select()
    .from(news)
    .where(and(previous ? gt(news.date, previous) : undefined, lte(news.date, current)))
    .orderBy(...ORDER);

  const symbols = [...new Set(rows.flatMap((row) => row.gameAssets))];
  const playable = await playableAssets(symbols, game);
  const items = rows.map((row) =>
    toItem(row, locale, row.gameAssets.flatMap((symbol) => playable.get(symbol) ?? []))
  );

  let last: NewsItem | null = null;
  if (items.length === 0) {
    const [lastRow] = await db
      .select()
      .from(news)
      .where(and(gte(news.date, archiveStart), lt(news.date, current)))
      .orderBy(desc(news.date), ...ORDER)
      .limit(1);
    if (lastRow) last = toItem(lastRow, locale);
  }

  // Avance rapide : ]départ, séance précédente], borné au passé de la partie
  let skipped = 0;
  if (since && previous && since < previous) {
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(news)
      .where(and(gt(news.date, since), lte(news.date, previous)));
    skipped = count;
  }

  return { date: current, items, last, skipped };
}

/** Archives de la partie : de la semaine « avant votre arrivée » à la séance courante, la plus récente d'abord */
export async function getNewsArchive(game: GameRef, locale: Locale): Promise<NewsArchive> {
  const archiveStart = addDays(game.startDate, -NEWS_BEFORE_DAYS);
  const rows = await db
    .select()
    .from(news)
    .where(and(gte(news.date, archiveStart), lte(news.date, game.currentDate)))
    .orderBy(desc(news.date), ...ORDER);

  const days: NewsArchive['days'] = [];
  for (const row of rows) {
    let day = days.at(-1);
    if (!day || day.date !== row.date) {
      day = { date: row.date, before: row.date < game.startDate, items: [] };
      days.push(day);
    }
    day.items.push(toItem(row, locale));
  }
  return { days };
}
