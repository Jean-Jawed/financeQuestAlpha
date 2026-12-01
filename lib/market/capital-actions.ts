/**
 * PASTFOLIO - OPÉRATIONS SUR LE CAPITAL
 * Divisions, regroupements, actions gratuites, scissions (table corporate_actions
 * de la base prix). Règles pures, utilisables côté client.
 *
 * ratio = actions après / actions avant (convention Yahoo). Les cours antérieurs
 * en base sont divisés par ce ratio : la courbe reste continue, et le jeu peut
 * le signaler une fois la date atteinte.
 */

export interface CapitalAction {
  /** Date d'effet (YYYY-MM-DD) */
  date: string;
  ratio: number;
}

export type CapitalActionKind = 'split' | 'reverse' | 'bonus' | 'adjustment';

/** Écart toléré pour reconnaître un nombre entier dans un ratio */
const EPSILON = 0.005;

function nearInteger(value: number): number | null {
  const rounded = Math.round(value);
  return Math.abs(value - rounded) < EPSILON ? rounded : null;
}

/**
 * Nature de l'opération, d'après son ratio
 * - split : division par n (ratio entier ≥ 2)
 * - reverse : regroupement de n actions en une (ratio = 1/n)
 * - bonus : n actions gratuites pour 10 (ratio = 1 + n/10)
 * - adjustment : le reste (scission, distribution exceptionnelle…)
 */
export function describeCapitalAction(ratio: number): { kind: CapitalActionKind; n: number } {
  if (ratio >= 2) {
    const n = nearInteger(ratio);
    if (n !== null) return { kind: 'split', n };
  }
  if (ratio > 0 && ratio < 1) {
    const n = nearInteger(1 / ratio);
    if (n !== null && n >= 2) return { kind: 'reverse', n };
  }
  if (ratio > 1 && ratio < 2) {
    const n = nearInteger((ratio - 1) * 10);
    if (n !== null && n >= 1 && n <= 9) return { kind: 'bonus', n };
  }
  return { kind: 'adjustment', n: 0 };
}
