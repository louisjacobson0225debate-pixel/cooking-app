import { MEALDB_BASE } from '../config.ts';
import type { RawRecipe } from '../types.ts';

type Meal = Record<string, string | null>;

const splitSteps = (text: string) =>
  text
    .split(/\r?\n/)
    .map((s) => s.replace(/^\s*(step\s*)?\d+\s*[.):-]?\s*$/i, '').replace(/^\s*(step\s*\d+\s*[.):-]?|\d+[.)])\s+/i, '').replace(/^[▢•\s]+/, '').trim())
    .filter((s) => s.length > 2);

export function parseMeal(meal: Meal): RawRecipe | undefined {
  if (!meal.idMeal || !meal.strMeal) return undefined;
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}`]?.trim();
    if (name) ingredients.push({ name, measure: meal[`strMeasure${i}`]?.trim() ?? '' });
  }
  const steps = splitSteps(meal.strInstructions ?? '');
  if (!ingredients.length || !steps.length) return undefined;
  return {
    id: `mealdb-${meal.idMeal}`,
    title: meal.strMeal.trim(),
    category: meal.strCategory ?? 'Other',
    area: meal.strArea ?? undefined,
    image: meal.strMealThumb ?? undefined,
    link: meal.strSource || undefined,
    video: meal.strYoutube || undefined,
    ingredients,
    steps,
    source: 'themealdb',
  };
}

async function get(path: string): Promise<RawRecipe[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(`${MEALDB_BASE}/${path}`, { signal: controller.signal });
    if (!res.ok) throw new Error(`TheMealDB answered ${res.status}`);
    const body = (await res.json()) as { meals: Meal[] | string | null };
    return Array.isArray(body.meals) ? body.meals.map(parseMeal).filter((r) => r !== undefined) : [];
  } finally {
    clearTimeout(timer);
  }
}

export const searchOnline = (query: string) => get(`search.php?s=${encodeURIComponent(query)}`);

/** Downloads the whole catalogue a letter at a time, so matching can look at every recipe. */
export async function downloadAll(onBatch: (recipes: RawRecipe[]) => void): Promise<{ failed: number }> {
  const letters = [...'abcdefghijklmnopqrstuvwxyz'];
  let failed = 0;
  while (letters.length) {
    const results = await Promise.allSettled(letters.splice(0, 4).map((l) => get(`search.php?f=${l}`)));
    failed += results.filter((r) => r.status === 'rejected').length;
    const found = results.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
    if (found.length) onBatch(found);
    // No connection at all: stop instead of waiting for every letter to time out.
    if (results.every((r) => r.status === 'rejected')) return { failed: failed + letters.length };
  }
  return { failed };
}
