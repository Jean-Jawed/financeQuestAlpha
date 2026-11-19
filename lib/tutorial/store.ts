/**
 * PASTFOLIO - TUTORIEL : ÉTAT CÔTÉ NAVIGATEUR
 * Lu une fois par l'écran de partie (/api/tutorial), puis tenu à jour sans
 * attendre le serveur : un conseil fermé disparaît tout de suite.
 */

'use client';

import { create } from 'zustand';
import { showXp } from '@/components/xp/xp-feedback';
import type { HintId, TutorialState } from './rules';
import type { TutorialAction } from './server';

/** Gestes du jeu qui font avancer la visite */
export type TourEvent = 'select' | 'order' | 'session';

interface TutorialStore {
  /** null : pas encore lu (ou illisible) : ni visite automatique ni conseils */
  state: TutorialState | null;
  /** Visite en cours, à l'étape donnée */
  step: number | null;
  /** Geste du joueur qu'attend l'étape en cours (posé par la visite) */
  awaiting: TourEvent | null;
  setAwaiting: (event: TourEvent | null) => void;
  /** Le joueur a fait un geste : l'étape qui l'attendait passe à la suivante */
  signal: (event: TourEvent) => void;
  load: () => Promise<TutorialState | null>;
  start: () => void;
  goTo: (step: number) => void;
  /** Fin de la visite : terminée, écartée ou remise à plus tard */
  finish: (how: 'complete' | 'skip' | 'defer') => void;
  markHint: (hint: HintId) => void;
}

async function post(body: TutorialAction) {
  try {
    const res = await fetch('/api/tutorial', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return res.ok ? ((await res.json()).data as { state: TutorialState | null; xp: unknown }) : null;
  } catch {
    return null;
  }
}

/** Envoyer un geste au serveur (le profil s'en sert aussi : revoir la visite, réafficher les conseils) */
export const postTutorialAction = post;

export const useTutorial = create<TutorialStore>((set, get) => ({
  state: null,
  step: null,
  awaiting: null,
  setAwaiting: (awaiting) => set({ awaiting }),
  signal(event) {
    const { step, awaiting } = get();
    if (step !== null && awaiting === event) set({ step: step + 1, awaiting: null });
  },

  async load() {
    try {
      const res = await fetch('/api/tutorial');
      if (!res.ok) return null;
      const state = (await res.json()).data as TutorialState;
      set({ state });
      return state;
    } catch {
      return null;
    }
  },

  start: () => set({ step: 0, awaiting: null }),
  goTo: (step) => set({ step, awaiting: null }),

  finish(how) {
    const current = get().state;
    set({ step: null, awaiting: null });
    if (current) {
      set({
        state:
          how === 'defer'
            ? { ...current, deferrals: current.deferrals + 1 }
            : { ...current, status: how === 'complete' ? 'done' : (current.status ?? 'skipped') },
      });
    }
    void post({ action: how }).then((data) => {
      if (data?.xp) showXp(data.xp as Parameters<typeof showXp>[0]);
    });
  },

  markHint(hint) {
    const current = get().state;
    if (!current || current.hintsSeen.includes(hint)) return;
    set({ state: { ...current, hintsSeen: [...current.hintsSeen, hint] } });
    void post({ action: 'hint', hint });
  },
}));
