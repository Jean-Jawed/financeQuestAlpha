/**
 * PASTFOLIO - IMAGES DE PARTAGE (Open Graph)
 * Gabarit 1200 × 630 : titre en Bodoni sur l'encre, gravure sur papier, double filet laiton
 * Les gravures sont lues en JPEG dans public/og/ (format accepté par le moteur de rendu)
 */

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { Fragment, isValidElement } from 'react';
import { ImageResponse } from 'next/og';
import { ENAMEL_HEX, PICTO_PATHS, type Enamel, type PictoName } from '@/components/landing/pictos';

export const OG_SIZE = { width: 1200, height: 630 };

const INK = '#0F1D19';
const PAPER = '#EFE6D2';
const PAPER_DIM = '#A9A08C';
const BRASS = '#C9A45C';

/**
 * Police Google en TTF, réduite aux caractères du texte (requête légère)
 * Renvoie null si Google Fonts est injoignable : la police par défaut prend le relais
 */
async function loadGoogleFont(family: string, weight: number, text: string, italic = false): Promise<ArrayBuffer | null> {
  try {
    const axes = italic ? `ital,wght@1,${weight}` : `wght@${weight}`;
    const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:${axes}&text=${encodeURIComponent(text)}`;
    const css = await (await fetch(url)).text();
    const source = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/);
    if (!source) return null;
    const response = await fetch(source[1]);
    return response.ok ? await response.arrayBuffer() : null;
  } catch {
    return null;
  }
}

async function loadEngraving(file: string): Promise<string | null> {
  try {
    const data = await readFile(path.join(process.cwd(), 'public', 'og', file));
    return `data:image/jpeg;base64,${data.toString('base64')}`;
  } catch {
    return null;
  }
}

interface OgImageOptions {
  /** Petite ligne en capitales au-dessus du titre */
  eyebrow: string;
  title: string;
  subtitle?: string;
  /** Fichier JPEG de public/og/ */
  engraving: string;
}

/** Satori ne lit pas les fragments React : on passe directement leurs enfants */
function unwrapFragment(node: React.ReactNode): React.ReactNode {
  if (isValidElement<{ children?: React.ReactNode }>(node) && node.type === Fragment) return node.props.children;
  return node;
}

interface HomeOgImageOptions {
  eyebrow: string;
  title: string;
  tagline: string;
  /** « La course aux valeurs, de 2015 à 2026 » */
  period: string;
  chips: Array<{ picto: PictoName; enamel: Enamel; label: string }>;
}

/**
 * Image de partage de l'accueil : la même promesse que le haut de page
 * (titre, période, pastilles de couleur) et la vraie capture d'écran du jeu
 */
export async function renderHomeOgImage({ eyebrow, title, tagline, period, chips }: HomeOgImageOptions) {
  const text = `${eyebrow}${title}${tagline}${period}${chips.map((chip) => chip.label).join('')}PastFolio`;
  const [display, italic, label, sans, screenshot] = await Promise.all([
    loadGoogleFont('Bodoni Moda', 600, text),
    loadGoogleFont('Bodoni Moda', 400, text, true),
    loadGoogleFont('Barlow Condensed', 600, text.toUpperCase()),
    loadGoogleFont('Barlow', 500, text),
    loadEngraving('ecran-partie.jpg'),
  ]);

  const fonts = [
    ...(display ? [{ name: 'Bodoni', data: display, weight: 600 as const, style: 'normal' as const }] : []),
    ...(italic ? [{ name: 'BodoniItalic', data: italic, weight: 400 as const, style: 'normal' as const }] : []),
    ...(label ? [{ name: 'Barlow', data: label, weight: 600 as const, style: 'normal' as const }] : []),
    ...(sans ? [{ name: 'BarlowText', data: sans, weight: 500 as const, style: 'normal' as const }] : []),
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: `radial-gradient(ellipse at 30% 0%, #1B3029 0%, ${INK} 60%)`,
          padding: 24,
        }}
      >
        <div style={{ flex: 1, display: 'flex', border: `3px solid ${BRASS}`, padding: '40px 0 40px 52px', overflow: 'hidden' }}>
          {/* Texte */}
          <div style={{ width: 560, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ fontFamily: 'Barlow', fontSize: 22, letterSpacing: 4, color: BRASS, textTransform: 'uppercase' }}>
              {eyebrow}
            </div>
            <div style={{ fontFamily: 'Bodoni', fontSize: 70, lineHeight: 1.02, color: PAPER, marginTop: 16 }}>{title}</div>
            <div style={{ fontFamily: 'BodoniItalic', fontSize: 28, color: PAPER_DIM, marginTop: 12, lineHeight: 1.25 }}>
              {tagline}
            </div>
            <div style={{ display: 'flex', marginTop: 26 }}>
              <div
                style={{
                  fontFamily: 'Bodoni',
                  fontSize: 27,
                  color: '#E2C27E',
                  background: 'rgba(201,164,92,0.12)',
                  border: '1.5px solid rgba(201,164,92,0.5)',
                  borderRadius: 6,
                  padding: '8px 18px',
                }}
              >
                {period}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 22, marginTop: 30 }}>
              {chips.map((chip) => (
                <div key={chip.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 21,
                      background: ENAMEL_HEX[chip.enamel],
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.25), inset 0 -3px 0 rgba(0,0,0,0.2)',
                    }}
                  >
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 32 32"
                      fill="none"
                      stroke="#FFF8E8"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {unwrapFragment(PICTO_PATHS[chip.picto])}
                    </svg>
                  </div>
                  <div style={{ fontFamily: 'BarlowText', fontSize: 21, color: PAPER }}>{chip.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* L'écran de jeu, légèrement incliné, qui déborde à droite */}
          {screenshot && (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', position: 'relative' }}>
              <div
                style={{
                  display: 'flex',
                  position: 'absolute',
                  left: 36,
                  top: 40,
                  padding: 8,
                  background: '#2A1C10',
                  border: `2px solid ${BRASS}99`,
                  borderRadius: 10,
                  transform: 'rotate(2deg)',
                  boxShadow: '0 30px 60px rgba(0,0,0,0.7)',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={screenshot} alt="" width={600} height={464} style={{ borderRadius: 5 }} />
              </div>
            </div>
          )}
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: fonts.length > 0 ? fonts : undefined }
  );
}

export async function renderOgImage({ eyebrow, title, subtitle, engraving }: OgImageOptions) {
  const text = `${eyebrow}${title}${subtitle ?? ''}PastFolio`;
  const [display, label, image] = await Promise.all([
    loadGoogleFont('Bodoni Moda', 600, text),
    loadGoogleFont('Barlow Condensed', 600, text.toUpperCase()),
    loadEngraving(engraving),
  ]);

  const fonts = [
    ...(display ? [{ name: 'Bodoni', data: display, weight: 600 as const, style: 'normal' as const }] : []),
    ...(label ? [{ name: 'Barlow', data: label, weight: 600 as const, style: 'normal' as const }] : []),
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: INK,
          padding: 28,
        }}
      >
        <div
          style={{
            flex: 1,
            display: 'flex',
            border: `3px solid ${BRASS}`,
            padding: 8,
          }}
        >
          <div
            style={{
              flex: 1,
              display: 'flex',
              border: `1px solid ${BRASS}66`,
              padding: '44px 48px',
              gap: 44,
              alignItems: 'center',
            }}
          >
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div
                style={{
                  fontFamily: 'Barlow',
                  fontSize: 24,
                  letterSpacing: 4,
                  color: BRASS,
                  textTransform: 'uppercase',
                }}
              >
                {eyebrow}
              </div>
              <div
                style={{
                  fontFamily: 'Bodoni',
                  fontSize: title.length > 48 ? 54 : 66,
                  lineHeight: 1.05,
                  color: PAPER,
                  marginTop: 22,
                }}
              >
                {title}
              </div>
              {subtitle && (
                <div style={{ fontFamily: 'Bodoni', fontSize: 28, color: PAPER_DIM, marginTop: 22, lineHeight: 1.3 }}>
                  {subtitle}
                </div>
              )}
              <div
                style={{
                  fontFamily: 'Barlow',
                  fontSize: 22,
                  letterSpacing: 3,
                  color: PAPER_DIM,
                  marginTop: 34,
                  textTransform: 'uppercase',
                }}
              >
                PastFolio
              </div>
            </div>
            {image && (
              <div
                style={{
                  width: 400,
                  height: 440,
                  display: 'flex',
                  background: PAPER,
                  border: `4px solid ${BRASS}`,
                  padding: 8,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt="" width={372} height={412} style={{ objectFit: 'cover' }} />
              </div>
            )}
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: fonts.length > 0 ? fonts : undefined }
  );
}
