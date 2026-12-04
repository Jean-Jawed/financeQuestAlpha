/**
 * PASTFOLIO - COMPONENT: JoinGroupCard
 * Ligne « Rejoindre un groupe » du registre des parties de groupe : saisir le
 * code reçu de l'organisateur mène à la page d'invitation du groupe
 */

'use client';

import { useState } from 'react';
import { EnamelButton } from '@/components/machine/instruments';
import { useRouter } from 'next/navigation';
import { useI18n } from '@/lib/i18n/client';
import { INVITE_CODE_PATTERN } from '@/lib/game/groups';

export function JoinGroupCard() {
  const router = useRouter();
  const { m, href } = useI18n();
  const t = m.groups.join;
  const [code, setCode] = useState('');
  const normalized = code.trim().toUpperCase();
  const valid = INVITE_CODE_PATTERN.test(normalized);

  return (
    <li>
      <form
        className="flex flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (valid) router.push(href(`/groups/join/${normalized}`));
        }}
      >
        <span
          aria-hidden="true"
          className="hidden h-16 w-24 shrink-0 items-center justify-center rounded border border-xp/30 font-display text-2xl text-xp-bright sm:flex"
        >
          ⚿
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-semibold text-paper">{m.dashboard.slots.joinTitle}</span>
          <span className="block text-xs text-paper-dim">{t.cardText}</span>
        </span>
        <span className="flex gap-2">
          <input
            value={code}
            onChange={(event) => setCode(event.target.value)}
            maxLength={8}
            placeholder={t.placeholder}
            aria-label={t.placeholder}
            autoCapitalize="characters"
            className="num h-10 w-full min-w-0 rounded border border-ivory-line bg-ivory px-3 text-base uppercase tracking-[0.25em] text-ivory-ink shadow-[inset_0_2px_3px_rgba(0,0,0,0.3)] focus:border-xp focus:outline-none focus:ring-1 focus:ring-xp sm:w-40"
          />
          <EnamelButton type="submit" tone="green" size="sm" disabled={!valid} className="min-h-[40px] px-4">
            {t.cta}
          </EnamelButton>
        </span>
      </form>
    </li>
  );
}
