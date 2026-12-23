import { TOOL_BY_NAME } from '../data/tools.ts';
import type { Goals, Macros, Recipe } from '../types.ts';
import { perServing } from './recipe.ts';

export type Kitchen = { ingredients: ReadonlySet<string>; tools: ReadonlySet<string> };

export type Match = {
  recipe: Recipe;
  macros?: Macros;
  missing: string[];
  missingTools: string[];
  fitsGoals: boolean;
};

/** The tool you own that does this job: itself, a stand-in, or undefined. */
export function ownedTool(tool: string, owned: ReadonlySet<string>): string | undefined {
  if (owned.has(tool)) return tool;
  return TOOL_BY_NAME.get(tool)?.swap?.find((s) => owned.has(s));
}

export function missingIngredients(recipe: Recipe, have: ReadonlySet<string>): string[] {
  const need = new Set(recipe.ingredients.map((i) => i.pantry));
  need.delete('water');
  return [...need].filter((n) => !have.has(n));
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

export function matchRecipe(recipe: Recipe, kitchen: Kitchen, goals: Goals, servings?: number): Match {
  const macros = perServing(recipe, servings);
  return {
    recipe,
    macros,
    missing: missingIngredients(recipe, kitchen.ingredients),
    missingTools: recipe.tools.filter((t) => !ownedTool(t, kitchen.tools)),
    fitsGoals: fitsGoals(macros, goals),
  };
}

export type MatchOptions = { maxMissing: number; toolsOnly: boolean };

export function findMeals(matches: Match[], { maxMissing, toolsOnly }: MatchOptions): Match[] {
  return matches
    .filter((m) => m.fitsGoals && m.missing.length <= maxMissing && (!toolsOnly || m.missingTools.length === 0))
    .sort(
      (a, b) =>
        a.missing.length - b.missing.length ||
        a.missingTools.length - b.missingTools.length ||
        (b.macros?.protein ?? 0) - (a.macros?.protein ?? 0) ||
        a.recipe.title.localeCompare(b.recipe.title),
    );
}

/** Things that are easy to leave out or swap, so missing one matters less than missing the chicken. */
const SEASONINGS = new Set(['salt', 'pepper', 'dried herbs', 'fresh herbs', 'paprika', 'cumin', 'chili powder', 'curry powder', 'turmeric', 'cinnamon', 'spices', 'vanilla']);
const weigh = (items: string[]) => items.reduce((sum, i) => sum + (SEASONINGS.has(i) ? 0.25 : 1), 0);

export type Closest = Match & { haveCount: number; needCount: number };

/**
 * Recipes nearest to what is in the kitchen, best first. Those you have at least half of
 * come first, with the fewest things to buy at the top.
 */
export function closestMeals(matches: Match[], have: ReadonlySet<string>, options: { toolsOnly: boolean; useGoals: boolean }, limit = 50): Closest[] {
  return matches
    .filter((m) => (!options.toolsOnly || !m.missingTools.length) && (!options.useGoals || m.fitsGoals))
    .map((m) => {
      const need = [...new Set(m.recipe.ingredients.map((i) => i.pantry))].filter((n) => n !== 'water');
      const got = need.filter((n) => have.has(n));
      const toBuy = weigh(m.missing);
      const gotWeight = weigh(got);
      return {
        match: { ...m, haveCount: got.length, needCount: need.length },
        useful: got.some((n) => !SEASONINGS.has(n)),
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

/**
 * Keeps recipes whose ingredient list is between two lengths, shortest first.
 * Either end can be blank. The same number in both finds exactly that many.
 */
export function byIngredientCount(matches: Match[], from: string, to: string): Match[] {
  const min = limit(from);
  const max = limit(to);
  if (min === undefined && max === undefined) return matches;
  const count = (m: Match) => m.recipe.ingredients.length;
  return matches
    .filter((m) => count(m) >= (min ?? 0) && count(m) <= (max ?? Infinity))
    .sort((a, b) => count(a) - count(b));
}
