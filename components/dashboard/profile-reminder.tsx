/**
 * PASTFOLIO - COMPONENT: ProfileReminder
 * « Carte d'agent · 2 / 4 remplis » : étiquette de la rangée « À faire » du tableau de
 * bord, pour qui a passé l'accueil (ou les comptes antérieurs au profil). Masquable ;
 * le choix est mémorisé dans ce navigateur.
 */

'use client';

import { useEffect, useState } from 'react';
import { PlayerAvatar } from '@/components/profile/player-avatar';
import { TodoChip } from '@/components/pwa/install';
import { useI18n } from '@/lib/i18n/client';

const STORAGE_KEY = 'fq-profile-reminder-hidden';

interface ProfileReminderProps {
  name: string;
  avatarId: string | null;
  /** Champs de la carte déjà remplis, sur le total */
  filled: number;
  total: number;
}

export function ProfileReminder({ name, avatarId, filled, total }: ProfileReminderProps) {
  const { m, fmt, href } = useI18n();
  const t = m.profile.reminder;
  // Masqué jusqu'à la lecture du stockage : pas de clignotement
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    try {
      setHidden(window.localStorage.getItem(STORAGE_KEY) === '1');
    } catch {
      setHidden(false);
    }
  }, []);

  if (hidden) return null;

  function dismiss() {
    setHidden(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Stockage indisponible (navigation privée) : masqué pour cette visite seulement
    }
  }

  return (
    <TodoChip
      icon={<PlayerAvatar avatarId={avatarId} name={name} size={36} />}
      title={t.chipTitle}
      text={fmt(t.progress, { done: filled, total })}
      href={href('/profile')}
      onDismiss={dismiss}
      dismissLabel={t.dismiss}
    />
  );
}
