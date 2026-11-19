/**
 * PASTFOLIO - TUTORIEL : RÈGLES
 * Visite guidée de la première partie et conseils de premier contact
 * (fonctions pures, partagées entre le serveur et l'écran de partie)
 *
 * Déclenchement :
 * - jamais vue et « Je découvre » (ou expérience non renseignée) : la visite démarre d'elle-même ;
 * - jamais vue et « Je connais un peu / Je m'y connais » : un bandeau la propose ;
 * - « Plus tard » : reproposée aux parties suivantes, au plus TUTORIAL_MAX_DEFERRALS fois ;
 * - terminée ou « Je connais déjà » : plus jamais d'elle-même (bouton « ? » et profil pour la revoir).
 */

import type { ExperienceLevel } from '../profile/rules';

export const TUTORIAL_STATUSES = ['done', 'skipped'] as const;
export type TutorialStatus = (typeof TUTORIAL_STATUSES)[number];

/** Nombre de « plus tard » après lequel la visite ne se propose plus d'elle-même */
export const TUTORIAL_MAX_DEFERRALS = 3;

/** Conseils de premier contact, affichés une fois par compte */
export const HINT_IDS = ['short', 'margin', 'fast-forward', 'group', 'synchro'] as const;
export type HintId = (typeof HINT_IDS)[number];

export function isHintId(value: string): value is HintId {
  return (HINT_IDS as readonly string[]).includes(value);
}

/** Ce que l'écran de partie lit au chargement */
export interface TutorialState {
  status: TutorialStatus | null;
  deferrals: number;
  hintsSeen: HintId[];
  experience: ExperienceLevel | null;
}

export type TutorialLaunch = 'auto' | 'offer' | 'none';

/** La visite démarre-t-elle d'elle-même, se propose-t-elle, ou rien ? */
export function tutorialLaunch(state: Pick<TutorialState, 'status' | 'deferrals' | 'experience'>): TutorialLaunch {
  if (state.status !== null || state.deferrals >= TUTORIAL_MAX_DEFERRALS) return 'none';
  return state.experience === 'intermediate' || state.experience === 'expert' ? 'offer' : 'auto';
}
