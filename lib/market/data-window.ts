/**
 * PASTFOLIO - FENÊTRE DE DONNÉES
 * Règles pures (sans base) : période ouverte aux joueurs, ancienneté d'un cours
 *
 * La base prix peut contenir plus de cours que ce que le jeu ouvre : la table
 * settings (data_start_date, data_end_date) fixe la fenêtre publiée. On importe,
 * on contrôle, puis on publie en changeant ces deux valeurs.
 */

// ==========================================
// FENÊTRE PUBLIÉE
// ==========================================

export interface DateWindow {
  /** YYYY-MM-DD */
  start: string;
  /** YYYY-MM-DD */
  end: string;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Valeur de settings exploitable comme date (YYYY-MM-DD), sinon null */
export function parseSettingDate(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!ISO_DATE.test(trimmed) || Number.isNaN(Date.parse(`${trimmed}T00:00:00Z`))) return null;
  return trimmed;
}

/**
 * Fenêtre à chercher dans les cours : la fenêtre publiée, bornée par les
 * cours réellement en base. Une borne publiée absente ou illisible retombe sur
 * la borne des données : jamais de date ouverte sans cours.
 *
 * @param published - Bornes lues dans settings (null si absentes)
 * @param data - Premier et dernier cours en base
 * @returns null si les deux fenêtres ne se recouvrent pas
 */
export function publishedWindow(
  published: { start: string | null; end: string | null },
  data: DateWindow
): DateWindow | null {
  const start = published.start && published.start > data.start ? published.start : data.start;
  const end = published.end && published.end < data.end ? published.end : data.end;
  return start <= end ? { start, end } : null;
}

// ==========================================
// ANCIENNETÉ D'UN COURS
// ==========================================

/**
 * Au-delà, le dernier cours connu est trop ancien pour être négocié : cotation
 * suspendue, actif retiré ou ticker renommé chez le fournisseur. Les fermetures
 * normales les plus longues en base font 11 jours (Golden Week, fêtes chinoises).
 */
export const STALE_QUOTE_DAYS = 14;

/** Le cours daté `quoteDate` est-il trop ancien le jour `currentDate` ? */
export function isQuoteStale(quoteDate: string, currentDate: string): boolean {
  const age = (Date.parse(`${currentDate}T00:00:00Z`) - Date.parse(`${quoteDate}T00:00:00Z`)) / 86_400_000;
  return age > STALE_QUOTE_DAYS;
}
