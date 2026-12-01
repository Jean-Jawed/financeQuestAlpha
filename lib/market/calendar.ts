/**
 * PASTFOLIO - MARKET CALENDAR
 * Calendrier de jeu piloté par les données de la base prix
 *
 * Un « jour de bourse » est une date où au moins 25 % des actifs hors crypto
 * ont un prix. Mesuré sur 2023-2024 :
 * - jour normal : 184 à 214 actifs cotés (sur 214)
 * - férié US ou européen seulement (Thanksgiving, 4 juillet, 1er mai) : 110 à 130,
 *   l'autre grande place reste ouverte → jour joué
 * - fermeture générale (vendredi saint, Noël, Nouvel An) : 10 à 27, seules
 *   quelques places asiatiques cotent → jour sauté
 * Pas de liste de jours fériés codée en dur : la plage jouable est la fenêtre
 * publiée (table settings), bornée par les cours réellement en base.
 */

import { sql } from 'drizzle-orm';
import { marketQuery } from './db';
import { parseSettingDate, publishedWindow } from './data-window';

// ==========================================
// CONFIGURATION
// ==========================================

/** Part minimale des actifs hors crypto cotés pour qu'un jour soit joué */
const MIN_QUOTED_SHARE = 0.25;

/** Fenêtre de recherche du jour de bourse voisin (au-delà : fin des données) */
const SEARCH_WINDOW_DAYS = 14;

// ==========================================
// TYPES
// ==========================================

export interface PriceCoverage {
  /** Premier jour de bourse ouvert aux joueurs (YYYY-MM-DD) */
  start: string;
  /** Dernier jour de bourse ouvert aux joueurs (YYYY-MM-DD) */
  end: string;
  /** Dernière mise à jour des cours (settings.last_data_update, YYYY-MM-DD), si connue */
  updatedAt: string | null;
}

// ==========================================
// TRADING DAYS
// ==========================================

/**
 * Jour de bourse le plus proche de `date` dans une direction
 * Parcourt l'index (date, asset_id) sur une fenêtre de 14 jours au plus
 *
 * @param direction - 'after' (> date), 'from' (≥ date) ou 'until' (≤ date, en reculant)
 * @returns YYYY-MM-DD, ou null s'il n'y en a pas (fin des données)
 */
async function findTradingDate(
  date: string,
  direction: 'after' | 'from' | 'until'
): Promise<string | null> {
  const dateFilter =
    direction === 'after'
      ? sql`p.date > ${date}::date AND p.date <= ${date}::date + ${SEARCH_WINDOW_DAYS}::int`
      : direction === 'from'
        ? sql`p.date >= ${date}::date AND p.date <= ${date}::date + ${SEARCH_WINDOW_DAYS}::int`
        : sql`p.date <= ${date}::date AND p.date >= ${date}::date - ${SEARCH_WINDOW_DAYS}::int`;

  const order = direction === 'until' ? sql`DESC` : sql`ASC`;

  const results = await marketQuery(sql`
    SELECT p.date::text AS date
    FROM prices p
    JOIN assets a ON a.id = p.asset_id
    JOIN asset_types t ON t.id = a.asset_type_id
    WHERE t.code <> 'CRYPTO' AND ${dateFilter}
    GROUP BY p.date
    HAVING COUNT(*) >= (
      SELECT COUNT(*) * ${MIN_QUOTED_SHARE}::numeric
      FROM assets a2
      JOIN asset_types t2 ON t2.id = a2.asset_type_id
      WHERE t2.code <> 'CRYPTO' AND a2.is_active
    )
    ORDER BY p.date ${order}
    LIMIT 1
  `);

  return results.length > 0 ? results[0].date : null;
}

/**
 * Jour de bourse suivant la date donnée (pour « Jour suivant »)
 */
export async function getNextTradingDate(date: string): Promise<string | null> {
  return findTradingDate(date, 'after');
}

/**
 * Premier jour de bourse à partir de la date donnée incluse (création de partie)
 */
export async function getTradingDateOnOrAfter(date: string): Promise<string | null> {
  return findTradingDate(date, 'from');
}

// ==========================================
// COVERAGE (cache mémoire)
// ==========================================

const COVERAGE_TTL_MS = 60 * 60 * 1000; // 1 h : la base n'est mise à jour qu'à l'import

let coverageCache: { value: PriceCoverage; expiresAt: number } | null = null;

/**
 * Plage de jours de bourse ouverte aux joueurs
 *
 * Fenêtre publiée (settings.data_start_date / data_end_date), bornée par les
 * cours réellement en base, puis ramenée aux jours de bourse : le premier à
 * partir du début, le dernier jusqu'à la fin. Voir lib/market/data-window.ts
 */
export async function getPriceCoverage(): Promise<PriceCoverage> {
  const now = Date.now();

  if (coverageCache && coverageCache.expiresAt > now) {
    return coverageCache.value;
  }

  // MIN/MAX sur la clé de l'index (date, asset_id) : lecture d'index instantanée
  const [[bounds], settings] = await Promise.all([
    marketQuery(sql`
      SELECT
        (SELECT date::text FROM prices ORDER BY date ASC LIMIT 1) AS first_date,
        (SELECT date::text FROM prices ORDER BY date DESC LIMIT 1) AS last_date
    `),
    marketQuery(sql`
      SELECT key, value FROM settings
      WHERE key IN ('data_start_date', 'data_end_date', 'last_data_update')
    `),
  ]);

  const setting = (key: string) => settings.find((row) => row.key === key)?.value ?? null;
  const data = { start: String(bounds.first_date), end: String(bounds.last_date) };
  const open =
    publishedWindow({ start: parseSettingDate(setting('data_start_date')), end: parseSettingDate(setting('data_end_date')) }, data) ??
    data;

  if (open === data && (setting('data_start_date') || setting('data_end_date'))) {
    console.warn('[Calendar] Fenêtre publiée hors des données en base : bornes des données utilisées');
  }

  const [start, end] = await Promise.all([
    findTradingDate(open.start, 'from'),
    findTradingDate(open.end, 'until'),
  ]);

  const updatedAt = setting('last_data_update');
  const value: PriceCoverage = {
    // Premier cours plus ancien que le premier jour de bourse (crypto seule cotée
    // des semaines avant les actions) : le calendrier complet tranche
    start: start ?? (await getTradingCalendar()).find((date) => date >= open.start) ?? open.start,
    end: end ?? open.end,
    updatedAt: updatedAt ? String(updatedAt).slice(0, 10) : null,
  };
  coverageCache = { value, expiresAt: now + COVERAGE_TTL_MS };

  return value;
}

// ==========================================
// CALENDRIER COMPLET (cache mémoire)
// ==========================================

let calendarCache: { value: string[]; expiresAt: number } | null = null;

/**
 * Tous les jours de bourse de la base prix, triés (même critère que findTradingDate)
 * Une requête par heure au plus : la base n'est mise à jour qu'à l'import
 */
export async function getTradingCalendar(): Promise<string[]> {
  const now = Date.now();
  if (calendarCache && calendarCache.expiresAt > now) return calendarCache.value;

  const results = await marketQuery(sql`
    SELECT p.date::text AS date
    FROM prices p
    JOIN assets a ON a.id = p.asset_id
    JOIN asset_types t ON t.id = a.asset_type_id
    WHERE t.code <> 'CRYPTO'
    GROUP BY p.date
    HAVING COUNT(*) >= (
      SELECT COUNT(*) * ${MIN_QUOTED_SHARE}::numeric
      FROM assets a2
      JOIN asset_types t2 ON t2.id = a2.asset_type_id
      WHERE t2.code <> 'CRYPTO' AND a2.is_active
    )
    ORDER BY p.date ASC
  `);

  const value = results.map((row) => String(row.date));
  calendarCache = { value, expiresAt: now + COVERAGE_TTL_MS };
  return value;
}

/**
 * Jours de bourse strictement après `after` et jusqu'à `until` inclus
 */
export async function getTradingDatesBetween(after: string, until: string): Promise<string[]> {
  const calendar = await getTradingCalendar();
  return calendar.filter((date) => date > after && date <= until);
}
