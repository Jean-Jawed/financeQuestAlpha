/**
 * PASTFOLIO - ILLUSTRATIONS DES SCÉNARIOS ET DES CRISES
 * Lithographies en couleur du domaine public (Puck, Currier & Ives, Hokusai),
 * dans public/landing/ ; crédits dans content/landing/credits.json.
 * Partagées par l'accueil, la page Le jeu et le formulaire de nouvelle partie.
 */

import type { Enamel } from '@/components/landing/pictos';
import type { CrisisPresetId } from './groups';
import type { ScenarioId } from './scenarios';

export interface Visual {
  image: string;
  /** Cadrage dans une vignette recadrée (CSS object-position) */
  focus?: string;
}

export const SCENARIO_VISUALS: Record<ScenarioId, Visual & { enamel: Enamel }> = {
  libre: { image: '/landing/dragon.webp', enamel: 'green', focus: 'center 35%' },
  'ruee-bancaire': { image: '/landing/chateau-cartes.webp', enamel: 'red', focus: 'center 25%' },
  ours: { image: '/landing/dresseur-ours.webp', enamel: 'amber' },
  crypto: { image: '/landing/klondike.webp', enamel: 'violet', focus: 'center 45%' },
  orient: { image: '/landing/mitsui.webp', enamel: 'teal' },
  diamant: { image: '/landing/vague.webp', enamel: 'blue' },
};

export const CRISIS_VISUALS: Record<CrisisPresetId, Visual> = {
  'chine-2015': { image: '/landing/oeuf.webp' },
  'brexit-2016': { image: '/landing/tourbillon.webp' },
  'trump-2016': { image: '/landing/lendemain.webp', focus: 'center 30%' },
  'bitcoin-2017': { image: '/landing/bulles.webp' },
  'automne-2018': { image: '/landing/ours.webp', focus: 'center 35%' },
  'covid-2020': { image: '/landing/cyclone.webp', focus: 'center 70%' },
  'inflation-2022': { image: '/landing/bulle-gonflee.webp', focus: 'center 15%' },
  'banques-2023': { image: '/landing/fou-argent.webp' },
};
