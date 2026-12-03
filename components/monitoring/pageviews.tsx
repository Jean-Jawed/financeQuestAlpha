/**
 * PASTFOLIO - PAGES VUES (navigation sans rechargement)
 * tracking.js compte la page de chargement ; ce composant compte les suivantes,
 * à chaque changement d'adresse dans l'application
 */

'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { monitor } from '@/lib/monitoring';

export function MonitoringPageviews() {
  const pathname = usePathname();
  const previous = useRef<string | null>(null);

  useEffect(() => {
    // Première page : déjà comptée par tracking.js
    if (previous.current !== null && previous.current !== pathname) monitor('pageview');
    previous.current = pathname;
  }, [pathname]);

  return null;
}
