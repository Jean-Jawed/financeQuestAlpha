import { describe, expect, it } from 'vitest';
import { HINT_IDS, TUTORIAL_MAX_DEFERRALS, isHintId, tutorialLaunch } from '@/lib/tutorial/rules';
import { tourSteps } from '@/components/tutorial/guided-tour';
import { ui as fr } from '@/lib/i18n/messages/fr/ui';
import { ui as en } from '@/lib/i18n/messages/en/ui';

describe('tutorialLaunch', () => {
  it('démarre seule pour un débutant ou une expérience non renseignée', () => {
    expect(tutorialLaunch({ status: null, deferrals: 0, experience: 'beginner' })).toBe('auto');
    expect(tutorialLaunch({ status: null, deferrals: 0, experience: null })).toBe('auto');
  });

  it('se propose seulement aux joueurs qui se disent expérimentés', () => {
    expect(tutorialLaunch({ status: null, deferrals: 0, experience: 'intermediate' })).toBe('offer');
    expect(tutorialLaunch({ status: null, deferrals: 1, experience: 'expert' })).toBe('offer');
  });

  it('ne revient plus une fois terminée, écartée ou trop souvent remise', () => {
    expect(tutorialLaunch({ status: 'done', deferrals: 0, experience: null })).toBe('none');
    expect(tutorialLaunch({ status: 'skipped', deferrals: 0, experience: 'beginner' })).toBe('none');
    expect(tutorialLaunch({ status: null, deferrals: TUTORIAL_MAX_DEFERRALS - 1, experience: null })).toBe('auto');
    expect(tutorialLaunch({ status: null, deferrals: TUTORIAL_MAX_DEFERRALS, experience: null })).toBe('none');
  });
});

describe('conseils et étapes', () => {
  it('reconnaît les conseils connus', () => {
    expect(isHintId('short')).toBe(true);
    expect(isHintId('nope')).toBe(false);
  });

  it('chaque étape et chaque conseil a ses textes dans les deux langues', () => {
    for (const dict of [fr, en]) {
      for (const step of [...tourSteps('desk'), ...tourSteps('mobile')]) {
        expect(dict.tutorial.steps[step.id].title).toBeTruthy();
      }
      for (const hint of HINT_IDS) expect(dict.tutorial.hints[hint].body).toBeTruthy();
      expect(dict.tutorial.lexicon.length).toBe(fr.tutorial.lexicon.length);
    }
  });

  it('la courbe a son étape au bureau seulement (sur téléphone, elle est dans le ticket)', () => {
    expect(tourSteps('desk').map((s) => s.id)).toContain('chart');
    expect(tourSteps('mobile').map((s) => s.id)).not.toContain('chart');
  });
});
