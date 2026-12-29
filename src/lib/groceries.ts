import { ITEMS } from '../data/foods.ts';
import { findFood } from './nutrition.ts';
import type { Recipe } from '../types.ts';

/** Something a recipe needs. `name` is the app's item name, so it can move straight to Your kitchen. */
export type GroceryItem = {
  name: string;
  uses: { recipe: string; measure: string }[];
  done: boolean;
};

/** Something typed in by hand, kept exactly as written: "2 lb chicken thighs", "paper towels". */
export type ListItem = { id: string; text: string; done: boolean };

/** Adds what the recipes need and the kitchen lacks. `have` holds families. The same recipe is only counted once. */
export function addRecipes(list: GroceryItem[], recipes: Recipe[], have: ReadonlySet<string>): GroceryItem[] {
  const items = new Map(list.map((i) => [i.name, i]));
  for (const recipe of recipes) {
    for (const { item, family, measure } of recipe.ingredients) {
      if (family === 'water' || have.has(family)) continue;
      const old = items.get(item);
      if (old?.uses.some((u) => u.recipe === recipe.title && u.measure === measure)) continue;
      items.set(item, { name: item, uses: [...(old?.uses ?? []), { recipe: recipe.title, measure }], done: false });
    }
  }
  return [...items.values()];
}

const ORDER = [...new Set([...ITEMS.values()].map((f) => f.group))];

/** Groups anything by shop section, in the same order as Your kitchen. Unknown things go last. */
export function bySection<T>(list: T[], nameOf: (x: T) => string): { title: string; data: T[] }[] {
  const sections = new Map<string, T[]>();
  for (const x of list) {
    const title = findFood(nameOf(x))?.group || 'Everything else';
    sections.set(title, [...(sections.get(title) ?? []), x]);
  }
  const rank = (t: string) => (ORDER.includes(t) ? ORDER.indexOf(t) : ORDER.length);
  return [...sections].map(([title, data]) => ({ title, data })).sort((a, b) => rank(a.title) - rank(b.title));
}
