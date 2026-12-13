/**
 * PASTFOLIO - LES NOUVELLES DU MONDE : chargement côté écran de jeu
 * useNewsEdition : l'édition de la séance courante, relue à chaque changement de séance
 * useNewsArchive : les archives de la partie, chargées seulement à l'ouverture du journal
 */

'use client';

import { useEffect, useRef, useState } from 'react';
import type { NewsArchive, NewsEdition } from '@/lib/news/types';

type Load<T> = { data: T | null; error: boolean };

/**
 * @param since - Séance de départ d'une avance rapide, lue au moment du chargement
 *                (son changement seul ne relance pas la lecture)
 */
export function useNewsEdition(gameId: string, currentDate: string | null, since: string | null): Load<NewsEdition> {
  const [state, setState] = useState<Load<NewsEdition>>({ data: null, error: false });
  const sinceRef = useRef(since);
  sinceRef.current = since;

  useEffect(() => {
    if (!currentDate) return;
    let cancelled = false;
    const params = new URLSearchParams();
    if (sinceRef.current && sinceRef.current < currentDate) params.set('since', sinceRef.current);
    const query = params.toString() ? `?${params.toString()}` : '';
    fetch(`/api/games/${gameId}/news${query}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((json) => !cancelled && setState({ data: json.data as NewsEdition, error: false }))
      .catch(() => !cancelled && setState((s) => ({ data: s.data, error: true })));
    return () => {
      cancelled = true;
    };
  }, [gameId, currentDate]);

  // Édition d'une autre séance encore affichée : ne pas la montrer comme celle du jour
  const data = state.data && state.data.date === currentDate ? state.data : null;
  return { data, error: state.error && !data };
}

export function useNewsArchive(gameId: string, currentDate: string, enabled: boolean): Load<NewsArchive> {
  const [state, setState] = useState<Load<NewsArchive> & { date: string | null }>({ data: null, error: false, date: null });

  useEffect(() => {
    if (!enabled || state.date === currentDate) return;
    let cancelled = false;
    fetch(`/api/games/${gameId}/news?view=archive`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((json) => !cancelled && setState({ data: json.data as NewsArchive, error: false, date: currentDate }))
      .catch(() => !cancelled && setState({ data: null, error: true, date: null }));
    return () => {
      cancelled = true;
    };
  }, [gameId, currentDate, enabled, state.date]);

  return { data: state.date === currentDate ? state.data : null, error: state.error };
}
