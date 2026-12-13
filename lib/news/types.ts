/**
 * PASTFOLIO - LES NOUVELLES DU MONDE : types partagés (serveur et écran de jeu)
 * Les textes sont déjà dans la langue du joueur.
 */

/** 1 actualité générale, 2 financière, 3 bilan de marché */
export type NewsType = 1 | 2 | 3;
/** 1 brève, 2 article, 3 une */
export type NewsImportance = 1 | 2 | 3;

export interface NewsAsset {
  symbol: string;
  name: string;
}

export interface NewsItem {
  id: string;
  date: string;
  type: NewsType;
  importance: NewsImportance;
  title: string;
  lede: string | null;
  /** Clé d'image du bucket « news » (voir newsImageUrl) */
  image: string;
  /** Actifs jouables dans ce scénario (édition du jour seulement) */
  assets: NewsAsset[];
}

/** Ce que montre la manchette à la séance courante */
export interface NewsEdition {
  date: string;
  /** Nouvelles de la séance, la une d'abord */
  items: NewsItem[];
  /** Jour sans nouvelle : la dernière édition parue (la une seulement) */
  last: NewsItem | null;
  /** Après une avance rapide : nouvelles parues pendant les séances sautées */
  skipped: number;
}

export interface NewsArchiveDay {
  date: string;
  /** Avant le début de la partie (« Avant votre arrivée ») */
  before: boolean;
  items: NewsItem[];
}

export interface NewsArchive {
  days: NewsArchiveDay[];
}
