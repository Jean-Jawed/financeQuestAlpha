/**
 * Tests de la fenêtre de données (lib/market/data-window.ts)
 */

import { describe, expect, it } from 'vitest';
import { STALE_QUOTE_DAYS, isQuoteStale, parseSettingDate, publishedWindow } from '@/lib/market/data-window';

const DATA = { start: '2015-01-01', end: '2026-11-30' };

describe('parseSettingDate', () => {
  it('accepte une date YYYY-MM-DD, espaces autour compris', () => {
    expect(parseSettingDate('2017-01-02')).toBe('2017-01-02');
    expect(parseSettingDate(' 2025-12-31 ')).toBe('2025-12-31');
  });

  it('refuse le reste', () => {
    expect(parseSettingDate(null)).toBeNull();
    expect(parseSettingDate('')).toBeNull();
    expect(parseSettingDate('31/12/2025')).toBeNull();
    expect(parseSettingDate('2025-13-45')).toBeNull();
    expect(parseSettingDate('2026-02-01 04:57:14+00')).toBeNull();
  });
});

describe('publishedWindow', () => {
  it('ouvre la fenêtre publiée quand les données la couvrent', () => {
    expect(publishedWindow({ start: '2017-01-02', end: '2025-12-31' }, DATA)).toEqual({
      start: '2017-01-02',
      end: '2025-12-31',
    });
  });

  it('ne dépasse jamais les cours en base', () => {
    expect(publishedWindow({ start: '2010-01-01', end: '2030-12-31' }, DATA)).toEqual(DATA);
  });

  it('retombe sur les données pour une borne absente', () => {
    expect(publishedWindow({ start: null, end: '2025-12-31' }, DATA)).toEqual({ start: DATA.start, end: '2025-12-31' });
    expect(publishedWindow({ start: '2017-01-02', end: null }, DATA)).toEqual({ start: '2017-01-02', end: DATA.end });
    expect(publishedWindow({ start: null, end: null }, DATA)).toEqual(DATA);
  });

  it('renvoie null si la fenêtre publiée ne recouvre pas les données', () => {
    expect(publishedWindow({ start: '2027-01-01', end: '2027-12-31' }, DATA)).toBeNull();
    expect(publishedWindow({ start: '2025-12-31', end: '2017-01-02' }, DATA)).toBeNull();
  });
});

describe('isQuoteStale', () => {
  it('accepte le cours du jour et les fermetures normales (Golden Week : 11 jours)', () => {
    expect(isQuoteStale('2025-06-10', '2025-06-10')).toBe(false);
    expect(isQuoteStale('2019-04-26', '2019-05-07')).toBe(false);
    expect(isQuoteStale('2025-06-01', '2025-06-15')).toBe(false); // pile 14 jours
  });

  it(`refuse un cours de plus de ${STALE_QUOTE_DAYS} jours`, () => {
    expect(isQuoteStale('2025-06-01', '2025-06-16')).toBe(true);
    // Actif muet depuis fin 2024 (ticker renommé) : figé en 2025
    expect(isQuoteStale('2024-12-31', '2025-03-03')).toBe(true);
  });
});
