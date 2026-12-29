import { MIN_COVERAGE } from '../config.ts';
import { TOOLS } from '../data/tools.ts';
import type { Macros, RawRecipe, Recipe } from '../types.ts';
import { estimate, familyOf, itemName } from './nutrition.ts';

export function findTools(steps: string[], measures: string[] = []): string[] {
  const text = steps.join(' ');
  const cutting = measures.join(' ');
  return TOOLS.filter(
    (t) => t.needs.test(text) || (t.name === 'Knife and cutting board' && t.needs.test(cutting)),
  ).map((t) => t.name);
}

const assumedServings = (category: string) =>
  /dessert/i.test(category) ? 8 : /starter|breakfast/i.test(category) ? 2 : 4;

/** Big batches serve more people, so raise the guess until a serving is a plausible size. */
const MAX_GUESSED_KCAL = 1100;

export function buildRecipe(raw: RawRecipe): Recipe {
  const nutrition = estimate(raw.ingredients);
  const guess = Math.min(24, Math.max(assumedServings(raw.category), Math.ceil(nutrition.total.kcal / MAX_GUESSED_KCAL)));
  return {
    ...raw,
    ingredients: raw.ingredients.map((i) => {
      const item = itemName(i.name);
      return { ...i, item, family: familyOf(item) };
    }),
    tools: raw.tools ?? findTools(raw.steps, raw.ingredients.map((i) => i.measure)),
    ...nutrition,
    servings: raw.servings ?? guess,
    servingsKnown: raw.servings !== undefined,
  };
}

/** Macros for one serving, or undefined when too many ingredients are unknown to give a fair number. */
export function perServing(recipe: Recipe, servings = recipe.servings): Macros | undefined {
  if (recipe.coverage < MIN_COVERAGE) return undefined;
  const t = recipe.total;
  return {
    kcal: Math.round(t.kcal / servings),
    protein: Math.round(t.protein / servings),
    carbs: Math.round(t.carbs / servings),
    fat: Math.round(t.fat / servings),
  };
}
