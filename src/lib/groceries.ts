import { PANTRY_GROUPS } from '../data/foods.ts';
import { pantryName } from './nutrition.ts';
import type { Recipe } from '../types.ts';

export type GroceryItem = {
  /** Same names as My kitchen, so bought items can move straight there. */
  name: string;
  /** Which recipes want it, and how much. Empty when typed in by hand. */
  uses: { recipe: string; measure: string }[];
  done: boolean;
};

/** Adds what the recipes need and the kitchen lacks. The same recipe is only counted once. */
export function addRecipes(list: GroceryItem[], recipes: Recipe[], have: ReadonlySet<string>): GroceryItem[] {
  const items = new Map(list.map((i) => [i.name, i]));
  for (const recipe of recipes) {
    for (const { pantry, measure } of recipe.ingredients) {
      if (pantry === 'water' || have.has(pantry)) continue;
      const old = items.get(pantry);
      if (old?.uses.some((u) => u.recipe === recipe.title && u.measure === measure)) continue;
      items.set(pantry, { name: pantry, uses: [...(old?.uses ?? []), { recipe: recipe.title, measure }], done: false });
    }
  }
  return [...items.values()];
}

export function addByHand(list: GroceryItem[], text: string): GroceryItem[] {
  const name = pantryName(text);
  return !name || list.some((i) => i.name === name) ? list : [...list, { name, uses: [], done: false }];
}

/** Grouped by shop section, in the same order as My kitchen. */
export function bySection(list: GroceryItem[]): { title: string; data: GroceryItem[] }[] {
  const sections = PANTRY_GROUPS.map((g) => ({ title: g.title, data: list.filter((i) => g.items.includes(i.name)) }));
  const known = new Set(PANTRY_GROUPS.flatMap((g) => g.items));
  sections.push({ title: 'Other', data: list.filter((i) => !known.has(i.name)) });
  return sections.filter((s) => s.data.length);
}
