import type { ThemeId } from '../types';

export interface Theme {
  id: ThemeId;
  label: string;
  /** Card background. */
  surface: string;
  /** Foreground colour that stays readable on top of `surface`. */
  fg: string;
  /** Translucent button fill tuned for the same background. */
  btn: string;
  /** Solid swatch used in the setup screen. */
  swatch: string;
}

export const THEMES: Theme[] = [
  {
    id: 'plains',
    label: 'Branco',
    surface: 'bg-linear-to-br from-amber-50 to-stone-300',
    fg: 'text-stone-900',
    btn: 'bg-stone-900/10 hover:bg-stone-900/20 active:bg-stone-900/30',
    swatch: 'bg-linear-to-br from-amber-50 to-stone-300',
  },
  {
    id: 'island',
    label: 'Azul',
    surface: 'bg-linear-to-br from-sky-500 to-blue-900',
    fg: 'text-white',
    btn: 'bg-white/15 hover:bg-white/25 active:bg-white/35',
    swatch: 'bg-linear-to-br from-sky-500 to-blue-900',
  },
  {
    id: 'swamp',
    label: 'Preto',
    surface: 'bg-linear-to-br from-slate-600 to-slate-950',
    fg: 'text-white',
    btn: 'bg-white/15 hover:bg-white/25 active:bg-white/35',
    swatch: 'bg-linear-to-br from-slate-600 to-slate-950',
  },
  {
    id: 'mountain',
    label: 'Vermelho',
    surface: 'bg-linear-to-br from-red-500 to-rose-900',
    fg: 'text-white',
    btn: 'bg-white/15 hover:bg-white/25 active:bg-white/35',
    swatch: 'bg-linear-to-br from-red-500 to-rose-900',
  },
  {
    id: 'forest',
    label: 'Verde',
    surface: 'bg-linear-to-br from-emerald-500 to-green-900',
    fg: 'text-white',
    btn: 'bg-white/15 hover:bg-white/25 active:bg-white/35',
    swatch: 'bg-linear-to-br from-emerald-500 to-green-900',
  },
  {
    id: 'gold',
    label: 'Dourado',
    surface: 'bg-linear-to-br from-amber-300 to-yellow-600',
    fg: 'text-stone-900',
    btn: 'bg-stone-900/10 hover:bg-stone-900/20 active:bg-stone-900/30',
    swatch: 'bg-linear-to-br from-amber-300 to-yellow-600',
  },
  {
    id: 'colorless',
    label: 'Incolor',
    surface: 'bg-linear-to-br from-zinc-400 to-zinc-700',
    fg: 'text-white',
    btn: 'bg-white/15 hover:bg-white/25 active:bg-white/35',
    swatch: 'bg-linear-to-br from-zinc-400 to-zinc-700',
  },
];

const FALLBACK = THEMES[6];

export function getTheme(id: ThemeId): Theme {
  return THEMES.find((theme) => theme.id === id) ?? FALLBACK;
}

/** Picks the next unused colour so new players never look alike. */
export function nextThemeId(taken: ThemeId[]): ThemeId {
  const free = THEMES.find((theme) => !taken.includes(theme.id));
  return (free ?? THEMES[taken.length % THEMES.length]).id;
}
