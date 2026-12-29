import type { Place } from '../data/foods.ts';

export const color = {
  bg: '#0A0A0A',
  card: '#181818',
  raised: '#272727',
  line: '#2B2B2B',
  text: '#FFFFFF',
  soft: '#ABABAB',
  faint: '#7D7D7D',
  black: '#0A0A0A',
  tile: '#D9D9D6',
  tip: '#0F2A30',
  tipText: '#7FD6E4',
};

/** Loaded in App.tsx. Used for titles and numbers; everything else is the iPhone's own font. */
export const display = 'Gabarito_700Bold';

export const macroColor = { protein: '#FF7A70', carbs: '#FFD640', fat: '#85E0F2' };

export type Tint = { bg: string; ink: string; dark: string; light: string };

/** Each place has a bright version for tiles and a dark one for the things you can add. */
export const placeTint: Record<Place | 'tools', Tint> = {
  fridge: { bg: '#C8F08F', ink: '#2F4A12', dark: '#243018', light: '#C8F08F' },
  freezer: { bg: '#C5DFF8', ink: '#1F4C7E', dark: '#1A2733', light: '#C5DFF8' },
  pantry: { bg: '#F2D79B', ink: '#6A470F', dark: '#33291A', light: '#F2D79B' },
  spices: { bg: '#F9CBDD', ink: '#8A2550', dark: '#351F29', light: '#F9CBDD' },
  tools: { bg: '#D8D0F7', ink: '#43318A', dark: '#272238', light: '#D8D0F7' },
};
