/**
 * PASTFOLIO - LANDING: Pictos
 * Pictogrammes en émail de couleur : pastille pleine, dessin au trait ivoire.
 * La couleur varie d'un picto à l'autre pour rythmer l'accueil.
 */

import { cn } from '@/lib/utils/cn';

export type PictoName =
  | 'calendar'
  | 'orders'
  | 'bell'
  | 'gift'
  | 'shield'
  | 'coins'
  | 'users'
  | 'chat'
  | 'trophy'
  | 'globe'
  | 'clock';

/** Émaux : vert billet, vermillon, bleu de Prusse, ambre, améthyste, sarcelle */
export const ENAMELS = {
  green: 'bg-[#2B8A5C]',
  red: 'bg-[#C2482E]',
  blue: 'bg-[#2F63A8]',
  amber: 'bg-[#D18A1F]',
  violet: 'bg-[#7A55D6]',
  teal: 'bg-[#1F8C8C]',
} as const;

export type Enamel = keyof typeof ENAMELS;

const PATHS: Record<PictoName, React.ReactNode> = {
  calendar: (
    <>
      <rect x="5" y="7" width="22" height="20" rx="2.5" />
      <path d="M5 13h22M11 4v6M21 4v6" />
      <path d="M11 19h3M18 19h3M11 23h3" />
    </>
  ),
  orders: (
    <>
      <path d="M5 25h22" />
      <path d="M7 20l6-6 5 4 8-9" />
      <path d="M21 9h5v5" />
    </>
  ),
  bell: (
    <>
      <path d="M16 5c-5 0-7.5 3.5-7.5 8.5 0 5-2 7.5-3.5 9h22c-1.5-1.5-3.5-4-3.5-9C23.5 8.5 21 5 16 5z" />
      <path d="M13 26a3 3 0 006 0" />
    </>
  ),
  gift: (
    <>
      <rect x="5" y="12" width="22" height="15" rx="1.5" />
      <path d="M4 12h24M16 12v15" />
      <path d="M16 12c-2-5-8-6-8-2.5S14 12 16 12zM16 12c2-5 8-6 8-2.5S18 12 16 12z" />
    </>
  ),
  shield: (
    <>
      <path d="M16 4l10 4v7c0 6.5-4.5 11-10 13-5.5-2-10-6.5-10-13V8z" />
      <path d="M11.5 16l3.5 3.5 6-7" />
    </>
  ),
  coins: (
    <>
      <ellipse cx="13" cy="10" rx="8" ry="3.5" />
      <path d="M5 10v5c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5v-5" />
      <path d="M11 18.3V22c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5v-5c0-1.7-2.6-3-6-3.4" />
    </>
  ),
  users: (
    <>
      <circle cx="12" cy="11" r="4.5" />
      <path d="M4 26c0-4.5 3.6-8 8-8s8 3.5 8 8" />
      <circle cx="22.5" cy="12" r="3.5" />
      <path d="M21 18.2c4 .3 7 3.4 7 7.8" />
    </>
  ),
  chat: (
    <>
      <path d="M5 8a3 3 0 013-3h16a3 3 0 013 3v10a3 3 0 01-3 3H14l-6 5v-5H8a3 3 0 01-3-3z" />
      <path d="M11 11.5h10M11 15.5h6" />
    </>
  ),
  trophy: (
    <>
      <path d="M10 5h12v7a6 6 0 01-12 0z" />
      <path d="M10 8H5.5c0 4 2 6 4.8 6.5M22 8h4.5c0 4-2 6-4.8 6.5" />
      <path d="M16 18v4M11 27h10M13 22h6v5h-6z" />
    </>
  ),
  globe: (
    <>
      <circle cx="16" cy="16" r="11" />
      <path d="M5 16h22M16 5c3.5 3.5 4.5 7 4.5 11s-1 7.5-4.5 11c-3.5-3.5-4.5-7-4.5-11S12.5 8.5 16 5z" />
    </>
  ),
  clock: (
    <>
      <circle cx="16" cy="16" r="11" />
      <path d="M16 9v7l4.5 3" />
    </>
  ),
};

interface PictoProps {
  name: PictoName;
  enamel: Enamel;
  /** Diamètre de la pastille (classes Tailwind) */
  size?: string;
  className?: string;
}

export function Picto({ name, enamel, size = 'h-14 w-14', className }: PictoProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full ring-2 ring-black/30 shadow-[inset_0_2px_0_rgb(255_255_255/0.25),inset_0_-3px_0_rgb(0_0_0/0.2),0_3px_8px_rgb(0_0_0/0.35)]',
        ENAMELS[enamel],
        size,
        className
      )}
    >
      <svg
        viewBox="0 0 32 32"
        className="h-[58%] w-[58%] text-[#FFF8E8]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {PATHS[name]}
      </svg>
    </span>
  );
}
