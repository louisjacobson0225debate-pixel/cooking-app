import { ITEMS } from '../data/foods.ts';
import { TOOL_BY_NAME } from '../data/tools.ts';
import type { Goals, Macros, Recipe } from '../types.ts';
import { perServing } from './recipe.ts';

/** `ingredients` holds families, so any kind of onion covers a recipe that wants onions. */
export type Kitchen = { ingredients: ReadonlySet<string>; tools: ReadonlySet<string> };

export type Match = {
  recipe: Recipe;
  macros?: Macros;
  missing: string[];
  missingTools: string[];
};

/** The tool you own that does this job: itself, a stand-in, or undefined. */
export function ownedTool(tool: string, owned: ReadonlySet<string>): string | undefined {
  if (owned.has(tool)) return tool;
  return TOOL_BY_NAME.get(tool)?.swap?.find((s) => owned.has(s));
}

export function missingIngredients(recipe: Recipe, have: ReadonlySet<string>): string[] {
  const byFamily = new Map(recipe.ingredients.map((i) => [i.family, i.item]));
  byFamily.delete('water');
  return [...byFamily].filter(([family]) => !have.has(family)).map(([, item]) => item);
}

const limit = (s: string) => {
  const n = parseFloat(s.replace(',', '.'));
  return Number.isFinite(n) ? n : undefined;
};

export const hasGoals = (g: Goals) => Object.values(g).some((v) => limit(v) !== undefined);

export function fitsGoals(macros: Macros | undefined, goals: Goals): boolean {
  if (!hasGoals(goals)) return true;
  if (!macros) return false;
  const kcal = limit(goals.maxKcal);
  const protein = limit(goals.minProtein);
  const carbs = limit(goals.maxCarbs);
  const fat = limit(goals.maxFat);
  return (
    (kcal === undefined || macros.kcal <= kcal) &&
    (protein === undefined || macros.protein >= protein) &&
    (carbs === undefined || macros.carbs <= carbs) &&
    (fat === undefined || macros.fat <= fat)
  );
}

export function matchRecipe(recipe: Recipe, kitchen: Kitchen, servings?: number): Match {
  const macros = perServing(recipe, servings);
  return {
    recipe,
    macros,
    missing: missingIngredients(recipe, kitchen.ingredients),
    missingTools: recipe.tools.filter((t) => !ownedTool(t, kitchen.tools)),
  };
}

/** Things that are easy to leave out or swap, so missing one matters less than missing the chicken. */
const isSeasoning = (item: string) => {
  const food = ITEMS.get(item);
  return food?.place === 'spices' || food?.group === 'Fresh herbs' || item === 'vanilla extract';
};
const weigh = (items: string[]) => items.reduce((sum, i) => sum + (isSeasoning(i) ? 0.25 : 1), 0);

export type Closest = Match & { haveCount: number; needCount: number };

/**
 * Recipes nearest to what is in the kitchen, best first. Those you have at least half of
 * come first, with the fewest things to buy at the top.
 */
export function closestMeals(matches: Match[], have: ReadonlySet<string>, limit = Infinity): Closest[] {
  return matches
    .map((m) => {
      const byFamily = new Map(m.recipe.ingredients.filter((i) => i.family !== 'water').map((i) => [i.family, i.item]));
      const got = [...byFamily].filter(([family]) => have.has(family)).map(([, item]) => item);
      const toBuy = weigh(m.missing);
      const gotWeight = weigh(got);
      return {
        match: { ...m, haveCount: got.length, needCount: byFamily.size },
        useful: got.some((n) => !isSeasoning(n)),
        share: gotWeight / (gotWeight + toBuy),
        toBuy,
        gotWeight,
      };
    })
    .filter((x) => x.useful)
    .sort((a, b) => {
      const half = Number(b.share >= 0.5) - Number(a.share >= 0.5);
      if (half) return half;
      if (a.share < 0.5) return b.share - a.share || a.toBuy - b.toBuy;
      return a.toBuy - b.toBuy || a.match.missing.length - b.match.missing.length || b.gotWeight - a.gotWeight || a.match.recipe.title.localeCompare(b.match.recipe.title);
    })
    .slice(0, limit)
    .map((x) => x.match);
}

export type Filters = {
  category: string;
  goals: Goals;
  /** Fewest and most ingredients. Blank means any. */
  from: string;
  to: string;
  maxMissing: number;
  toolsOnly: boolean;
  sort: 'suggested' | 'closest' | 'protein' | 'short';
};

export const NO_FILTERS: Filters = {
  category: 'All',
  goals: { maxKcal: '', minProtein: '', maxCarbs: '', maxFat: '' },
  from: '',
  to: '',
  maxMissing: 99,
  toolsOnly: false,
  sort: 'suggested',
};

export const filterCount = (f: Filters) =>
  Number(hasGoals(f.goals)) + Number(!!f.from || !!f.to) + Number(f.maxMissing < 99) + Number(f.toolsOnly) + Number(f.sort !== 'suggested');

const words = (text: string) => text.toLowerCase().split(/\s+/).filter(Boolean);

export function matchesText(recipe: Recipe, query: string): boolean {
  const text = `${recipe.title} ${recipe.category} ${recipe.area ?? ''} ${recipe.ingredients.map((i) => `${i.name} ${i.item}`).join(' ')}`.toLowerCase();
  return words(query).every((w) => text.includes(w));
}

export function applyFilters(matches: Match[], have: ReadonlySet<string>, f: Filters): Match[] {
  const count = (m: Match) => m.recipe.ingredients.length;
  const min = limit(f.from) ?? 0;
  const max = limit(f.to) ?? Infinity;
  const kept = matches.filter(
    (m) =>
      (f.category === 'All' || m.recipe.category === f.category) &&
      fitsGoals(m.macros, f.goals) &&
      count(m) >= min &&
      count(m) <= max &&
      m.missing.length <= f.maxMissing &&
      (!f.toolsOnly || !m.missingTools.length),
  );
  if (f.sort === 'closest') return closestMeals(kept, have);
  if (f.sort === 'protein') return kept.sort((a, b) => (b.macros?.protein ?? 0) - (a.macros?.protein ?? 0));
  if (f.sort === 'short') return kept.sort((a, b) => count(a) - count(b));
  return kept;
}

/** Ingredients that would each complete the most recipes, best first. Red and white onions count together. */
export function unlockers(matches: Match[], top = 5): { item: string; family: string; count: number }[] {
  const families = new Map<string, Map<string, number>>();
  for (const { recipe, missing } of matches) {
    if (missing.length !== 1) continue;
    const family = recipe.ingredients.find((i) => i.item === missing[0])!.family;
    const items = families.get(family) ?? new Map<string, number>();
    families.set(family, items.set(missing[0], (items.get(missing[0]) ?? 0) + 1));
  }
  return [...families]
    .map(([family, items]) => {
      const ranked = [...items].sort((a, b) => b[1] - a[1]);
      return { item: ranked[0][0], family, count: ranked.reduce((n, [, c]) => n + c, 0) };
    })
    .sort((a, b) => b.count - a.count || a.item.localeCompare(b.item))
    .slice(0, top);
}
