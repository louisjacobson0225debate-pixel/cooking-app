import { FOODS, ITEMS, normal, type Food } from '../data/foods.ts';
import { FRAMEWORKS } from '../data/frameworks.ts';
import { LESSONS, type Lesson } from '../data/lessons.ts';
import { closestMeals, type Match } from './match.ts';

/**
 * Answers cooking questions from what is already in the app. It matches words, it is not an AI,
 * so it says so when it doesn't know.
 */
export type Answer = { text: string; recipes?: string[]; lessons?: string[]; frameworks?: string[] };

export const SUGGESTIONS = ['What can I make?', 'What temperature is chicken done?', 'What can I use instead of buttermilk?', 'How do I sear?', '2 cups flour in grams', 'What is umami?'];

/** Foods named anywhere in a sentence, longest names first. */
export function foodsIn(text: string): Food[] {
  const list = text.replace(/[?!:;]/g, ' ').split(/\s+/).filter(Boolean);
  const found: Food[] = [];
  for (let i = 0; i < list.length; ) {
    let step = 1;
    for (let len = Math.min(4, list.length - i); len > 0; len--) {
      const food = FOODS.get(normal(list.slice(i, i + len).join(' ')));
      if (food && food.item !== 'water') {
        found.push(food);
        step = len;
        break;
      }
    }
    i += step;
  }
  return [...new Set(found)];
}

const TEMPERATURES: [RegExp, string][] = [
  [/chicken|turkey|poultry|duck/i, 'Chicken, turkey and other poultry are safe at 165°F (74°C) in the thickest part, ground or whole.'],
  [/ground|mince|burger|meatball|sausage/i, 'Ground beef, pork and lamb are safe at 160°F (71°C). Ground chicken and turkey need 165°F (74°C).'],
  [/fish|salmon|cod|tuna|seafood|shrimp/i, 'Fish is safe at 145°F (63°C), or when it is opaque and flakes easily. Shrimp are done when pink and opaque.'],
  [/steak|beef|lamb|pork|chop|roast|ham/i, 'Whole cuts of beef, pork and lamb are safe at 145°F (63°C), then a 3 minute rest. Tough cuts for shredding need about 195 to 205°F (90 to 96°C) to turn tender.'],
  [/egg/i, 'Egg dishes are safe at 160°F (71°C). Cook whole eggs until the white and yolk are firm.'],
  [/leftover|reheat|casserole/i, 'Reheat leftovers to 165°F (74°C).'],
];

const SWAPS: Record<string, string> = {
  buttermilk: 'For 1 cup, stir 1 tablespoon of lemon juice or vinegar into 1 cup of milk and wait 5 minutes. Thinned plain yogurt works too.',
  eggs: 'In baking, replace one egg with 1/4 cup of unsweetened applesauce or mashed banana, or 1 tablespoon of ground flaxseed mixed with 3 tablespoons of water. This doesn’t work for dishes that are mostly egg.',
  butter: 'Use about 3/4 the amount of oil in cooking and most quick breads. For cookies and pastry, margarine behaves more like butter.',
  milk: 'Any unsweetened plant milk works one for one in most recipes.',
  'heavy cream': 'For sauces and soups, use half and half, or 3/4 cup of milk with 1/4 cup of melted butter. That mix won’t whip.',
  'sour cream': 'Use plain Greek yogurt one for one.',
  'soy sauce': 'Tamari is closest. A pinch of salt with a little Worcestershire sauce also adds a savory note.',
  'fish sauce': 'Use soy sauce with a squeeze of lime, or a mashed anchovy.',
  'white wine': 'Use stock with a small splash of vinegar or lemon juice.',
  'red wine': 'Use beef stock with a small splash of red wine vinegar.',
  'baking powder': 'For 1 teaspoon, mix 1/4 teaspoon of baking soda with 1/2 teaspoon of cream of tartar.',
  cornstarch: 'Use twice as much flour, and simmer it a few minutes longer.',
  breadcrumbs: 'Use crushed crackers, oats or toasted, blitzed bread.',
  honey: 'Maple syrup works one for one.',
  garlic: 'Use about 1/8 teaspoon of garlic powder for each clove.',
  'fresh ginger': 'Use about 1/4 teaspoon of ground ginger for each tablespoon of fresh.',
  lemons: 'Lime juice works one for one. In cooked dishes, use half as much vinegar.',
  ricotta: 'Cottage cheese, blended smooth, is close.',
  'miso paste': 'Use soy sauce. Start with half the amount, since it is saltier.',
  tahini: 'Any mild nut butter works, such as almond or cashew.',
  mirin: 'Mix rice vinegar or white wine with a little sugar.',
  'brown sugar': 'Mix 1 cup of white sugar with 1 tablespoon of molasses, or just use white sugar.',
};

const CUP_ML = 236.6;
const VOLUMES: [RegExp, number, string][] = [
  [/^(cups?)$/, CUP_ML, 'cups'],
  [/^(tablespoons?|tbsps?)$/, CUP_ML / 16, 'tablespoons'],
  [/^(teaspoons?|tsps?)$/, CUP_ML / 48, 'teaspoons'],
  [/^(ml|milliliters?|millilitres?)$/, 1, 'ml'],
  [/^(quarts?)$/, CUP_ML * 4, 'quarts'],
  [/^(pints?)$/, CUP_ML * 2, 'pints'],
  [/^(lit(er|re)s?|l)$/, 1000, 'liters'],
];
const WEIGHTS: [RegExp, number, string][] = [
  [/^(g|grams?)$/, 1, 'grams'],
  [/^(oz|ounces?)$/, 28.35, 'ounces'],
  [/^(lbs?|pounds?)$/, 453.6, 'pounds'],
  [/^(kg|kilos?|kilograms?)$/, 1000, 'kg'],
];

const tidy = (n: number) => String(n >= 20 ? Math.round(n) : Math.round(n * 100) / 100);

function convert(text: string): string | undefined {
  const m = text.toLowerCase().replace(/[?]/g, '').match(/(\d+\s+\d+\/\d+|\d+\/\d+|\d*\.?\d+)\s*([a-z]+)\s*(?:of\s+)?(.*?)\s*\b(?:in|to|into|as)\s+([a-z]+)\s*$/);
  if (!m) return undefined;
  const amount = m[1].split(/\s+/).reduce((sum, p) => { const [a, b] = p.split('/').map(Number); return sum + (b ? a / b : a); }, 0);
  const find = (list: typeof VOLUMES, u: string) => list.find(([re]) => re.test(u));
  const [fv, fw, tv, tw] = [find(VOLUMES, m[2]), find(WEIGHTS, m[2]), find(VOLUMES, m[4]), find(WEIGHTS, m[4])];
  const food = foodsIn(m[3])[0];
  const say = (n: number, unit: string, about = '') => `${m[1]} ${m[2]}${food ? ` of ${food.item}` : ''} is ${about}${tidy(n)} ${unit}.`;
  if (fv && tv) return say((amount * fv[1]) / tv[1], tv[2]);
  if (fw && tw) return say((amount * fw[1]) / tw[1], tw[2]);
  if (!food?.cup) return fv || fw ? 'Changing between volume and weight depends on the food. Try “2 cups flour in grams”.' : undefined;
  if (fv && tw) return say(((amount * fv[1]) / CUP_ML) * food.cup / tw[1], tw[2], 'about ');
  if (fw && tv) return say(((amount * fw[1]) / food.cup) * CUP_ML / tv[1], tv[2], 'about ');
  return undefined;
}

const lessonIn = (text: string): Lesson | undefined => {
  const plain = ` ${normal(text.replace(/[?!-]/g, ' '))} `;
  return [...LESSONS]
    .sort((a, b) => b.title.length - a.title.length)
    .find((l) => {
      const title = normal(l.title.replace(/-/g, ' ').replace(/ reaction$/i, ''));
      const stem = title.replace(/e$/, '');
      return new RegExp(`\\b(${title}|${stem}(e|ed|ing))\\b`).test(plain);
    });
};

export function answer(text: string, matches: Match[], have: ReadonlySet<string>): Answer {
  const foods = foodsIn(text);
  const lesson = lessonIn(text);

  const converted = convert(text);
  if (converted) return { text: converted };

  if (/\b(temp|temperature|internal|done|safe|undercooked|cooked through|how hot|reheat)\b/i.test(text)) {
    const hit = TEMPERATURES.find(([re]) => re.test(text));
    if (hit) return { text: `${hit[1]} Check with a thermometer.`, lessons: ['coagulation'] };
  }

  if (/\b(substitut\w*|instead of|replace\w*|swap|out of|don.?t have|alternative)\b/i.test(text) && foods.length) {
    const food = foods[0];
    const family = [...ITEMS.values()].filter((f) => f.family === food.family && f.item !== food.item && !f.general).map((f) => f.item);
    const parts = [SWAPS[food.item], family.length ? `These are close to ${food.item}: ${family.slice(0, 6).join(', ')}.` : ''].filter(Boolean);
    return { text: parts.length ? parts.join(' ') : `I don’t have a good swap for ${food.item}.` };
  }

  const asksHow = /\b(how|what is|what.?s|what are|why|explain|teach|learn|difference)\b/i.test(text) && !/\bwhat (can|should|could)\b/i.test(text);
  if (lesson && (asksHow || !foods.length)) {
    return { text: `${lesson.about} ${lesson.remember}`, lessons: [lesson.id, ...lesson.see.slice(0, 2)] };
  }

  const framework = FRAMEWORKS.find((f) => normal(text.replace(/[?!]/g, '')).includes(normal(f.title).replace(/^(weeknight|hearty|slow|pan sauce|big) /, '')));
  if (framework) return { text: `${framework.about} Rough amounts: ${framework.ratio}`, frameworks: [framework.id] };

  if (foods.length) {
    const wanted = foods.map((f) => f.family);
    const hits = matches.filter((m) => wanted.every((w) => m.recipe.ingredients.some((i) => i.family === w)));
    const names = foods.map((f) => f.item).join(' and ');
    if (hits.length) {
      const best = [...hits].sort((a, b) => a.missing.length - b.missing.length).slice(0, 5);
      return { text: `I found ${hits.length} ${hits.length === 1 ? 'recipe' : 'recipes'} with ${names}. ${best.length < hits.length ? 'These need the fewest extra ingredients.' : ''}`.trim(), recipes: best.map((m) => m.recipe.id) };
    }
    return { text: `I couldn’t find a recipe with ${names}. Try fewer ingredients.` };
  }

  if (/\b(make|cook|eat|dinner|lunch|breakfast|hungry|recipe)\b/i.test(text)) {
    const near = closestMeals(matches, have, 5);
    return near.length
      ? { text: 'These are the closest to what is in your kitchen.', recipes: near.map((m) => m.recipe.id) }
      : { text: 'Add what you have to Your kitchen first, or name an ingredient, like “chicken and rice”.' };
  }

  return { text: 'I don’t know that one. I can suggest recipes from ingredients, explain a technique or taste, give safe temperatures, convert amounts and suggest swaps.' };
}
