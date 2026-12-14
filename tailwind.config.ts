// tailwind.config.ts
// Jetons de la direction artistique « La Corbeille »
// (docs/reviewOct2026/10_direction_artistique.md). Ne pas utiliser les
// couleurs Tailwind par défaut (slate, cyan…) dans les composants.
import type { Config } from 'tailwindcss';

/** Couleur lue dans une variable de canaux RGB, opacité Tailwind comprise (bg-ink/80) */
const c = (name: string) => `rgb(var(--c-${name}) / <alpha-value>)`;

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // Couleurs en variables (app/globals.css) : la salle (défaut, sombre) et,
      // dans .titre, l'écran de jeu clair « Titre au porteur ». Ne pas utiliser les
      // couleurs Tailwind par défaut dans les composants.
      colors: {
        ink: { DEFAULT: c('ink'), 2: c('ink-2'), 3: c('ink-3'), 4: c('ink-4') },
        line: {
          DEFAULT: 'rgb(var(--c-paper) / 0.12)',
          strong: 'rgb(var(--c-paper) / 0.24)',
        },
        paper: { DEFAULT: c('paper'), dim: c('paper-dim'), faint: c('paper-faint'), ink: c('paper-ink') },
        brass: { DEFAULT: c('brass'), bright: c('brass-bright'), deep: c('brass-deep'), shine: c('brass-shine'), shadow: c('brass-shadow') },
        gain: { DEFAULT: c('gain'), deep: c('gain-deep') },
        loss: { DEFAULT: c('loss'), deep: c('loss-deep') },
        wood: { dark: c('wood-dark'), DEFAULT: c('wood'), light: c('wood-light'), edge: c('wood-edge') },
        ivory: {
          DEFAULT: '#F2E8D2', // cartes nacrées
          deep: '#E3D6B8',
          line: '#A8956A',
          ink: '#2A2014', // texte sur ivoire
          dim: '#6B5B3E',
        },
        glass: c('glass'), // écran d'instrument encastré
        enamel: {
          green: '#2B7350',
          'green-light': '#3F9468',
          red: '#963722',
          'red-light': '#B9503A',
        },
        // Expérience (niveaux, barre d'XP) : améthyste
        xp: { DEFAULT: c('xp'), bright: c('xp-bright'), deep: c('xp-deep') },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        label: ['var(--font-label)', 'Arial Narrow', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        label: '0.14em',
      },
      borderRadius: {
        DEFAULT: '3px',
        sm: '2px',
        md: '4px',
        lg: '6px',
      },
      boxShadow: {
        plate: '0 1px 0 rgb(239 230 210 / 0.06) inset, 0 12px 32px -12px rgb(0 0 0 / 0.6)',
        lift: '0 18px 40px -18px rgb(0 0 0 / 0.75)',
      },
      keyframes: {
        // Bilan de séance : la ligne s'allume en vert ou en rouge puis s'éteint
        'flash-gain': {
          '0%, 30%': { backgroundColor: 'rgb(74 160 110 / 0.32)' },
          '100%': { backgroundColor: 'transparent' },
        },
        'flash-loss': {
          '0%, 30%': { backgroundColor: 'rgb(200 80 70 / 0.32)' },
          '100%': { backgroundColor: 'transparent' },
        },
        'ticker-scroll': {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        stamp: {
          '0%': { opacity: '0', transform: 'scale(1.8) rotate(-14deg)' },
          '60%': { opacity: '1', transform: 'scale(0.94) rotate(-8deg)' },
          '100%': { opacity: '1', transform: 'scale(1) rotate(-8deg)' },
        },
        'flip-in': {
          '0%': { opacity: '0', transform: 'rotateX(90deg)' },
          '100%': { opacity: '1', transform: 'rotateX(0)' },
        },
        rise: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fade: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        // Page d'accueil : la cloche d'ouverture
        'bell-swing': {
          '0%': { transform: 'rotate(0)' },
          '12%': { transform: 'rotate(16deg)' },
          '30%': { transform: 'rotate(-12deg)' },
          '48%': { transform: 'rotate(8deg)' },
          '66%': { transform: 'rotate(-4deg)' },
          '84%': { transform: 'rotate(2deg)' },
          '100%': { transform: 'rotate(0)' },
        },
        'ring-wave': {
          '0%': { opacity: '0.7', transform: 'scale(0.6)' },
          '100%': { opacity: '0', transform: 'scale(2.6)' },
        },
        curtain: {
          '0%': { clipPath: 'inset(0 0 0 0)' },
          '100%': { clipPath: 'inset(0 0 100% 0)' },
        },
        'rise-slow': {
          from: { opacity: '0', transform: 'translateY(18px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        odometer: {
          from: { opacity: '0.2', transform: 'translateY(-35%)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        // Les Nouvelles du monde : la manchette s'imprime, l'édition spéciale tombe, le journal glisse
        'press-in': {
          '0%': { opacity: '0', transform: 'translateY(-10px) scaleY(0.7)', filter: 'blur(3px)' },
          '100%': { opacity: '1', transform: 'none', filter: 'none' },
        },
        'paper-drop': {
          '0%': { opacity: '0', transform: 'translateY(-50px) rotate(-6deg) scale(0.88)' },
          '70%': { opacity: '1' },
          '100%': { opacity: '1', transform: 'rotate(-0.6deg)' },
        },
        'drawer-in': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        'xp-float': {
          '0%': { opacity: '0', transform: 'translateY(12px) scale(0.9)' },
          '15%': { opacity: '1', transform: 'translateY(0) scale(1.05)' },
          '25%': { transform: 'scale(1)' },
          '80%': { opacity: '1', transform: 'translateY(-6px)' },
          '100%': { opacity: '0', transform: 'translateY(-22px)' },
        },
      },
      animation: {
        ticker: 'ticker-scroll 60s linear infinite',
        stamp: 'stamp 260ms cubic-bezier(.2,.9,.3,1.2) both',
        'flip-in': 'flip-in 320ms ease-out both',
        rise: 'rise 280ms ease-out both',
        fade: 'fade 200ms ease-out both',
        'bell-swing': 'bell-swing 1.6s cubic-bezier(.36,.07,.19,.97) both',
        'ring-wave': 'ring-wave 1.4s ease-out both',
        curtain: 'curtain 1.1s cubic-bezier(.7,0,.2,1) both',
        'rise-slow': 'rise-slow 700ms cubic-bezier(.2,.7,.2,1) both',
        'spin-slow': 'spin 160s linear infinite',
        'xp-float': 'xp-float 2.4s ease-out both',
        'press-in': 'press-in 700ms cubic-bezier(.2,.8,.2,1) both',
        'paper-drop': 'paper-drop 750ms cubic-bezier(.18,.9,.25,1.05) both',
        'drawer-in': 'drawer-in 380ms cubic-bezier(.2,.8,.2,1) both',
        odometer: 'odometer 0.55s cubic-bezier(.2,.9,.3,1.1) both',
        'flash-gain': 'flash-gain 1.8s ease-out both',
        'flash-loss': 'flash-loss 1.8s ease-out both',
      },
    },
  },
  plugins: [],
};
export default config;
