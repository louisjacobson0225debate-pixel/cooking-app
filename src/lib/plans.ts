import type { Match } from './match.ts';

/** Ready-made weeks of dinners, picked from whatever recipes are loaded. */
export type MealPlan = { id: string; title: string; about: string; score: (m: Match) => number | undefined };

export const MEAL_PLANS: MealPlan[] = [
  { id: 'kitchen', title: 'From your kitchen', about: 'Seven dinners that need the fewest extra ingredients.', score: (m) => -m.missing.length },
  { id: 'protein', title: 'High protein week', about: 'At least 30g of protein a serving and under 750 calories.', score: (m) => (m.macros!.protein >= 30 && m.macros!.kcal <= 750 ? m.macros!.protein / m.macros!.kcal : undefined) },
  { id: 'light', title: 'Lighter week', about: 'Dinners between 300 and 500 calories a serving.', score: (m) => (m.macros!.kcal >= 300 && m.macros!.kcal <= 500 ? m.macros!.protein : undefined) },
  { id: 'simple', title: 'Short shopping list', about: 'Seven dinners with 8 ingredients or fewer.', score: (m) => (m.recipe.ingredients.length <= 8 ? -m.recipe.ingredients.length : undefined) },
  { id: 'veg', title: 'Meat-free week', about: 'Vegetarian and vegan dinners.', score: (m) => (/^veg/i.test(m.recipe.category) ? m.macros!.protein : undefined) },
];

const NOT_DINNER = /dessert|side|starter|breakfast|sauce/i;

/** The best seven, taking no more than two from any one category while there is a choice. */
export function pickWeek(plan: MealPlan, matches: Match[]): Match[] {
  const ranked = matches
    .filter((m) => m.macros && m.macros.kcal >= 250 && m.macros.kcal <= 950 && !NOT_DINNER.test(m.recipe.category))
    .map((m) => ({ m, score: plan.score(m) }))
    .filter((x): x is { m: Match; score: number } => x.score !== undefined)
    .sort((a, b) => b.score - a.score || a.m.recipe.title.localeCompare(b.m.recipe.title))
    .map((x) => x.m);
  const used = new Map<string, number>();
  const varied = ranked.filter((m) => {
    const n = used.get(m.recipe.category) ?? 0;
    used.set(m.recipe.category, n + 1);
    return n < 2;
  });
  return [...new Set([...varied, ...ranked])].slice(0, 7);
}

export type Collection = { id: string; title: string; test: (m: Match) => boolean };

export const COLLECTIONS: Collection[] = [
  { id: 'protein', title: 'High protein', test: (m) => (m.macros?.protein ?? 0) >= 35 },
  { id: 'five', title: '5 ingredients or fewer', test: (m) => m.recipe.ingredients.length <= 5 },
  { id: 'light', title: 'Under 400 calories', test: (m) => !!m.macros && m.macros.kcal <= 400 && !/dessert|side/i.test(m.recipe.category) },
  { id: 'no-oven', title: 'No oven needed', test: (m) => m.recipe.tools.length > 0 && !m.recipe.tools.includes('Oven') && !/dessert/i.test(m.recipe.category) },
  { id: 'soups', title: 'Soups and stews', test: (m) => /\b(soup|stew|broth|chowder|chili|casserole)\b/i.test(m.recipe.title) },
  { id: 'spicy', title: 'Bring the heat', test: (m) => m.recipe.ingredients.some((i) => ['chilies', 'hot sauce', 'cayenne pepper', 'gochujang', 'harissa', 'red pepper flakes'].includes(i.family)) },
  { id: 'umami', title: 'Umami rich', test: (m) => m.recipe.ingredients.filter((i) => ['soy sauce', 'hard cheese', 'mushrooms', 'tomato paste', 'fish sauce', 'miso paste', 'anchovies', 'oyster sauce'].includes(i.family)).length >= 2 },
  { id: 'meat-free', title: 'Meat-free', test: (m) => /^veg/i.test(m.recipe.category) },
  { id: 'breakfast', title: 'Breakfast', test: (m) => /breakfast/i.test(m.recipe.category) },
  { id: 'dessert', title: 'Something sweet', test: (m) => /dessert/i.test(m.recipe.category) },
];
