/**
 * PASTFOLIO - MESURE D'AUDIENCE (websites-monitoring de Virgule Studio)
 * Le script tracking.js, chargé en production seulement, compte la première page
 * vue et expose window.monitoringTrack(action, cible). Ce module compte les pages
 * suivantes (navigation sans rechargement) et les événements de l'application
 * installée (PWA). Ni cookie ni adresse IP conservée.
 * La clé n'est pas un secret : elle figure dans l'adresse du script, côté navigateur.
 */

export const MONITORING_SCRIPT =
  'https://websites-monitoring.vercel.app/tracking.js?siteId=pastfolio&key=545e9105eb850f694b8024ce7f3b30dd';

declare global {
  interface Window {
    monitoringTrack?: (action: string, target?: string | null) => Promise<boolean> | undefined;
  }
}

/**
 * Envoie un événement, en attendant le chargement du script si besoin
 * @returns true / false : envoi réussi / échoué ; undefined : envoyé sans retour
 *   (ancienne version du script en cache) ; null : script absent (hors production,
 *   hors ligne, bloqueur), rien n'est parti
 */
export function monitor(action: string, target: string | null = null): Promise<boolean | undefined | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  const send = () => (typeof window.monitoringTrack === 'function' ? window.monitoringTrack(action, target) : null);
  if (typeof window.monitoringTrack === 'function' || document.readyState === 'complete') {
    return Promise.resolve(send());
  }
  return new Promise((resolve) => {
    window.addEventListener('load', () => resolve(send()), { once: true });
  });
}
