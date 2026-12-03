/**
 * PASTFOLIO - COMPONENT: CrisisPicker
 * « Revivre une crise » à la création d'une partie : vignettes illustrées des
 * grandes crises ; un clic fixe la date de départ (les règles restent celles du
 * scénario choisi)
 */

'use client';

import Image from 'next/image';
import { useI18n } from '@/lib/i18n/client';
import { CRISIS_PRESETS, type CrisisPresetId } from '@/lib/game/groups';
import { CRISIS_VISUALS } from '@/lib/game/visuals';
import { cn } from '@/lib/utils/cn';

interface CrisisPickerProps {
  /** Date de départ actuelle (YYYY-MM-DD) : la crise qui y correspond est cochée */
  value: string;
  onPick: (start: string) => void;
  /** Bornes de la fenêtre jouable : les crises hors fenêtre ne sont pas proposées */
  minDate: string;
  maxDate: string;
  disabled?: boolean;
}

export function CrisisPicker({ value, onPick, minDate, maxDate, disabled = false }: CrisisPickerProps) {
  const { m } = useI18n();
  const t = m.dashboard.create;
  const crises = CRISIS_PRESETS.filter((preset) => preset.start >= minDate && preset.start <= maxDate);
  if (crises.length === 0) return null;

  return (
    <fieldset>
      <legend className="label mb-1 block">{t.crisisTitle}</legend>
      <p className="mb-3 text-xs text-paper-dim">{t.crisisHint}</p>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4" role="radiogroup">
        {crises.map((preset) => {
          const id = preset.id as CrisisPresetId;
          const visual = CRISIS_VISUALS[id];
          const selected = value === preset.start;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onPick(preset.start)}
              className={cn(
                'group flex flex-col overflow-hidden rounded border text-left transition-colors disabled:opacity-50',
                selected ? 'border-brass ring-1 ring-brass' : 'border-line hover:border-brass/60'
              )}
            >
              <span className="relative block aspect-[16/10] overflow-hidden bg-ink-2">
                <Image
                  src={visual.image}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 160px, 45vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  style={visual.focus ? { objectPosition: visual.focus } : undefined}
                />
              </span>
              <span
                className={cn(
                  'block min-h-[3rem] bg-ink px-2.5 py-1.5 text-xs leading-snug',
                  selected ? 'font-semibold text-brass' : 'text-paper'
                )}
              >
                {m.groups.crises[id]}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
