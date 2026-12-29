import type { Place } from '../data/foods.ts';
import type { RawRecipe } from '../types.ts';
import type { GroceryItem, ListItem } from './groceries.ts';
import { NO_FILTERS, type Filters } from './match.ts';
import { itemName } from './nutrition.ts';

export type PlannedMeal = { id: string; day: string; recipeId: string };
export type Folder = { id: string; name: string; recipeIds: string[] };

export type Saved = {
  version: 2;
  /** The app's item names, or whatever was typed for things it doesn't know. */
  ingredients: string[];
  /** Only for things kept somewhere other than their usual place. */
  places: Record<string, Place>;
  tools: string[];
  filters: Filters;
  servings: Record<string, number>;
  favorites: string[];
  plan: PlannedMeal[];
  groceries: GroceryItem[];
  myList: ListItem[];
  /** Days each recipe was cooked, oldest first. */
  cooked: Record<string, string[]>;
  /** Recipes written by hand, and variations built from frameworks. */
  myRecipes: RawRecipe[];
  folders: Folder[];
  /** Tip cards that were closed. */
  tipsClosed: string[];
};

export const FIRST_RUN: Saved = {
  version: 2,
  ingredients: ['salt', 'black pepper'],
  places: {},
  tools: [],
  filters: NO_FILTERS,
  servings: {},
  favorites: [],
  plan: [],
  groceries: [],
  myList: [],
  cooked: {},
  myRecipes: [],
  folders: [],
  tipsClosed: [],
};

/** Old names that covered several things, so ticking one keeps meaning the same. */
const SPLIT: Record<string, string[]> = {
  'fresh herbs': ['fresh parsley', 'fresh cilantro', 'fresh basil'],
  'dried herbs': ['dried oregano', 'dried thyme', 'bay leaves', 'italian seasoning'],
  spices: ['cumin', 'paprika', 'chili powder', 'cinnamon', 'turmeric', 'curry powder'],
};

/** Brings anything saved by an earlier version up to date without losing it. */
export function migrate(old: any): Saved {
  if (!old) return FIRST_RUN;
  if (old.version === 2) return { ...FIRST_RUN, ...old };
  const groceries: GroceryItem[] = Array.isArray(old.groceries) ? old.groceries : [];
  const byRecipe = new Map<string, GroceryItem>();
  for (const g of groceries.filter((g) => g.uses.length)) {
    const name = itemName(g.name);
    const same = byRecipe.get(name);
    byRecipe.set(name, { name, uses: [...(same?.uses ?? []), ...g.uses], done: g.done && (same?.done ?? true) });
  }
  return {
    ...FIRST_RUN,
    ingredients: [...new Set<string>((old.ingredients ?? FIRST_RUN.ingredients).flatMap((i: string) => SPLIT[i] ?? [itemName(i)]))],
    tools: old.tools ?? [],
    servings: old.servings ?? {},
    favorites: old.favorites ?? [],
    plan: old.plan ?? [],
    cooked: old.cooked ?? {},
    groceries: [...byRecipe.values()],
    // Anything without a recipe was typed in by hand, so it moves to the hand-made list.
    myList: groceries.filter((g) => !g.uses.length).map((g, n) => ({ id: `old-${n}`, text: g.name, done: g.done })),
  };
}
