/**
 * PASTFOLIO - PÉRIODE COUVERTE (AFFICHAGE)
 * La période ouverte aux joueurs, mise en mots pour les pages publiques
 * (accueil, FAQ, Le jeu). Une seule source : getPriceCoverage (fenêtre publiée).
 */

import { getPriceCoverage, type PriceCoverage } from './calendar';
import { MIN_SESSIONS_TO_RETIRE, latestStartDate } from '@/lib/game/scenarios';
import type { Formatters } from '@/lib/i18n/format';
import { fmt } from '@/lib/i18n/format';

/** Période couverte, ou null si la base prix est injoignable (la page s'affiche quand même) */
export async function loadCoverage(scope: string): Promise<PriceCoverage | null> {
  try {
    return await getPriceCoverage();
  } catch (error) {
    console.error(`[${scope}] Période couverte indisponible:`, error);
    return null;
  }
}

/** Durée couverte en années, arrondie (2 janvier 2015 → 30 novembre 2026 : 12) */
export function coverageYears(coverage: Pick<PriceCoverage, 'start' | 'end'>): number {
  const days = (Date.parse(`${coverage.end}T00:00:00Z`) - Date.parse(`${coverage.start}T00:00:00Z`)) / 86_400_000;
  return Math.max(Math.round(days / 365.25), 1);
}

/** Paramètres des textes de période : {start}, {end}, {years}, {lastStart}, {sessions}, {updated} */
export function coverageParams(coverage: PriceCoverage, f: Formatters): Record<string, string | number> {
  return {
    start: f.date(coverage.start),
    end: f.date(coverage.end),
    years: coverageYears(coverage),
    lastStart: f.date(latestStartDate(coverage.end)),
    sessions: MIN_SESSIONS_TO_RETIRE,
    updated: coverage.updatedAt ? f.date(coverage.updatedAt) : '',
  };
}

interface FaqItem {
  q: string;
  a: string;
}

interface CoverageFaq {
  q: string;
  a: string;
  updated: string;
  unavailable: string;
}

/** Position de la question « période » dans la FAQ : juste après « D'où viennent les cours ? » */
const COVERAGE_FAQ_INDEX = 3;

/** Questions de la FAQ, avec la question « Quelle période couvrent les cours ? » remplie */
export function faqWithCoverage(
  items: readonly FaqItem[],
  question: CoverageFaq,
  coverage: PriceCoverage | null,
  f: Formatters
): FaqItem[] {
  let answer = question.unavailable;
  if (coverage) {
    const params = coverageParams(coverage, f);
    answer = fmt(question.a, params) + (coverage.updatedAt ? ` ${fmt(question.updated, params)}` : '');
  }
  const list = [...items];
  list.splice(COVERAGE_FAQ_INDEX, 0, { q: question.q, a: answer });
  return list;
}
