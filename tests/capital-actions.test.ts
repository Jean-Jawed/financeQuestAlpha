/**
 * Tests des opérations sur le capital (lib/market/capital-actions.ts)
 * Ratios réels relevés chez Yahoo pour les actifs du jeu
 */

import { describe, expect, it } from 'vitest';
import { describeCapitalAction } from '@/lib/market/capital-actions';

describe('describeCapitalAction', () => {
  it('reconnaît les divisions', () => {
    expect(describeCapitalAction(10)).toEqual({ kind: 'split', n: 10 }); // KLAC 2026, NVDA 2024
    expect(describeCapitalAction(4)).toEqual({ kind: 'split', n: 4 }); // AAPL 2020
    expect(describeCapitalAction(25)).toEqual({ kind: 'split', n: 25 }); // NTT 2023
  });

  it('reconnaît les regroupements', () => {
    expect(describeCapitalAction(0.125)).toEqual({ kind: 'reverse', n: 8 }); // GE 2021
    expect(describeCapitalAction(0.1)).toEqual({ kind: 'reverse', n: 10 }); // UniCredit 2017
  });

  it('reconnaît les actions gratuites', () => {
    expect(describeCapitalAction(1.1)).toEqual({ kind: 'bonus', n: 1 }); // Air Liquide
    expect(describeCapitalAction(1.3)).toEqual({ kind: 'bonus', n: 3 }); // Hengrui 2015
  });

  it('classe le reste en ajustement (scissions, distributions)', () => {
    expect(describeCapitalAction(1.054).kind).toBe('adjustment'); // Pfizer / Viatris
    expect(describeCapitalAction(1.589).kind).toBe('adjustment'); // RTX
    expect(describeCapitalAction(0.8888888888888888).kind).toBe('adjustment'); // Unilever / Magnum
    expect(describeCapitalAction(2.5).kind).toBe('adjustment');
  });
});
