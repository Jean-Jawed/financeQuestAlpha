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
  | 'clock'
  | 'building'
  | 'document'
  | 'basket'
  | 'bitcoin'
  | 'ingot'
  | 'house'
  | 'exchange'
  | 'bolt'
  | 'flag'
  | 'storm'
  | 'exit'
  | 'swords'
  | 'sync';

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

/** Les mêmes couleurs en hexadécimal (images de partage, hors Tailwind) */
export const ENAMEL_HEX: Record<Enamel, string> = {
  green: '#2B8A5C',
  red: '#C2482E',
  blue: '#2F63A8',
  amber: '#D18A1F',
  violet: '#7A55D6',
  teal: '#1F8C8C',
};

/** Tracés des pictos (viewBox 32, trait 2) : aussi utilisés par les images de partage */
export const PICTO_PATHS: Record<PictoName, React.ReactNode> = {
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
  // Palais de la Bourse : fronton et colonnes
  building: (
    <>
      <path d="M4 11L16 5l12 6z" />
      <path d="M7 14v9M12.5 14v9M19.5 14v9M25 14v9" />
      <path d="M4 26h24M5 23h22" />
    </>
  ),
  document: (
    <>
      <path d="M8 4h11l6 6v18H8z" />
      <path d="M19 4v6h6M12 15h9M12 19h9M12 23h5" />
    </>
  ),
  basket: (
    <>
      <path d="M4 13h24l-3 13H7z" />
      <path d="M10 13l4-8M22 13l-4-8M12 17v5M16 17v5M20 17v5" />
    </>
  ),
  bitcoin: (
    <>
      <circle cx="16" cy="16" r="11" />
      <path d="M13 10v12M13 10h4.5a3 3 0 010 6H13M13 16h5a3 3 0 010 6h-5M15 8v2M15 22v2M18 8v2M18 22v2" />
    </>
  ),
  ingot: (
    <>
      <path d="M6 24l3-8h14l3 8z" />
      <path d="M10 16l2-6h8l2 6" />
    </>
  ),
  house: (
    <>
      <path d="M5 15L16 6l11 9" />
      <path d="M8 13v13h16V13M14 26v-7h4v7" />
    </>
  ),
  exchange: (
    <>
      <path d="M6 11h18l-4-4M26 21H8l4 4" />
    </>
  ),
  bolt: <path d="M18 4L8 18h7l-2 10 11-15h-7z" />,
  flag: (
    <>
      <path d="M8 28V5" />
      <path d="M8 6h15l-3 5 3 5H8" />
    </>
  ),
  storm: (
    <>
      <path d="M9 18a5 5 0 01.5-10A7 7 0 0123 9.5a4.5 4.5 0 01-.5 8.5z" />
      <path d="M15 20l-3 5h5l-3 5" />
    </>
  ),
  exit: (
    <>
      <path d="M14 5H7v22h7" />
      <path d="M13 16h14M22 11l5 5-5 5" />
    </>
  ),
  swords: (
    <>
      <path d="M5 5l15 15M27 5L12 20" />
      <path d="M18 22l4-4M14 22l-4-4M21 21l5 5M11 21l-5 5" />
    </>
  ),
  sync: (
    <>
      <path d="M25 13a9.5 9.5 0 00-17-4L6 11M7 19a9.5 9.5 0 0017 4l2-2" />
      <path d="M6 5v6h6M26 27v-6h-6" />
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
        {PICTO_PATHS[name]}
      </svg>
    </span>
  );
}
