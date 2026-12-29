import { FOODS, ITEMS, normal, type Food } from '../data/foods.ts';
import type { Macros } from '../types.ts';

/** Longest run of words in the name that we know: "fresh coconut milk" finds "coconut milk", not "milk". */
export function findFood(name: string): Food | undefined {
  const words = normal(name).split(' ');
  for (let len = words.length; len > 0; len--) {
    // Later words first, because the food usually ends the phrase ("garlic butter" is butter).
    for (let start = words.length - len; start >= 0; start--) {
      const food = FOODS.get(normal(words.slice(start, start + len).join(' ')));
      if (food) return food;
    }
  }
  return undefined;
}

/** The app's name for an ingredient, or the words as typed when it is not one we know. */
export const itemName = (name: string) => ITEMS.get(name)?.item ?? findFood(name)?.item ?? name.trim().toLowerCase().replace(/\s+/g, ' ');

/** What it can be swapped within: "red onions" and "white onions" are both "onions". */
export const familyOf = (item: string) => ITEMS.get(item)?.family ?? (item === 'water' ? 'water' : item);

const FRACTIONS: Record<string, string> = {
  '½': ' 1/2', '¼': ' 1/4', '¾': ' 3/4', '⅓': ' 1/3', '⅔': ' 2/3', '⅛': ' 1/8', '⅜': ' 3/8', '⅝': ' 5/8', '⅞': ' 7/8', '⁄': '/',
};

const NUMBER = String.raw`(\d+\s+\d+/\d+|\d+/\d+|\d*\.\d+|\d+)`;

function toNumber(s: string): number {
  return s.trim().split(/\s+/).reduce((sum, part) => {
    const [a, b] = part.split('/').map(Number);
    return sum + (b ? a / b : a);
  }, 0);
}

const GRAMS: [RegExp, number][] = [
  [/^(kg|kgs|kilo|kilos|kilograms?)\b/, 1000],
  [/^(g|gr|gram|grams|gms?)\b/, 1],
  [/^(lb|lbs|pounds?)\b/, 453.6],
  [/^(oz|ounces?)\b/, 28.35],
];
const CUPS: [RegExp, number][] = [
  [/^(fl oz|fluid ounces?)\b/, 1 / 8],
  [/^(ml|millilit(re|er)s?)\b/, 1 / 240],
  [/^(cl)\b/, 1 / 24],
  [/^(l|lit(re|er)s?)\b/, 1000 / 240],
  [/^(cups?|c)\b/, 1],
  [/^(tbsp?s?|tbls?p?s?|tblsp|tbs|tablespoons?)\b/, 1 / 16],
  [/^(tsps?|teaspoons?)\b/, 1 / 48],
  [/^(dessertspoons?)\b/, 1 / 24],
  [/^(pints?|pt)\b/, 2],
  [/^(quarts?|qt)\b/, 4],
];

/** Turns a written amount ("1 1/2 cups", "2 x 400g tins", "3 cloves") into grams, or undefined if it can't. */
export function toGrams(measure: string, food: Food): number | undefined {
  let text = measure.toLowerCase().replace(/[½¼¾⅓⅔⅛⅜⅝⅞⁄]/g, (c) => FRACTIONS[c]).replace(/\s+/g, ' ').trim();
  if (/\b(for|to) (deep[- ]?)?(fry|frying)\b/.test(text)) return food.cup / 8;

  const free = food.kcal === 0;
  if (/\b(pinch|dash|to taste|sprinkl\w*|garnish|to serve|for greasing|dusting|topping|drizzle)\b/.test(text) && !/\d/.test(text)) return 3;
  if (/\bhandful\b/.test(text)) return food.cup / 2;
  if (/\bknob\b/.test(text)) return 15;
  if (free) return 0;

  text = text.replace(/^(about|approx\w*|around|a|an|one)\s+/, (m) => (/^(a|an|one)\s/.test(m) ? '1 ' : ''));
  if (/\bzest\b/.test(text) && !/\bjuice\b/.test(text)) return 2;
  text = text.replace(/^(grated )?(juice|zest and juice|juice\/zest) of\s+/, '').replace(/^one\b/, '1').replace(/^half\b/, '1/2');
  if (/^(small |large )?(bunch|splash|sprigs?|leaves|chopped)\b/.test(text)) {
    // No number: fine for herbs and splashes, not enough to go on for anything bigger.
    if (/splash/.test(text)) return 10;
    return food.each <= 15 && food.each > 0 ? 15 : undefined;
  }

  // "2 x 400g" and "2 (400g) tins"
  const packs = text.match(new RegExp(`^${NUMBER}\\s*(?:x|×|\\()\\s*${NUMBER}\\s*(.*)$`));
  let times = 1;
  if (packs) {
    times = toNumber(packs[1]);
    text = `${packs[2]} ${packs[3]}`;
  }

  // "2-3 cloves" and "2 to 3 cloves" use the middle
  const range = text.match(new RegExp(`^${NUMBER}\\s*(?:-|–|to)\\s*${NUMBER}\\s*(.*)$`));
  let amount: number;
  let rest: string;
  if (range) {
    amount = (toNumber(range[1]) + toNumber(range[2])) / 2;
    rest = range[3];
  } else {
    const single = text.match(new RegExp(`^${NUMBER}\\s*(.*)$`));
    if (!single) return undefined;
    amount = toNumber(single[1]);
    rest = single[2];
  }
  if (!Number.isFinite(amount)) return undefined;
  amount *= times;

  for (const [re, g] of GRAMS) if (re.test(rest)) return amount * g;
  for (const [re, cups] of CUPS) if (re.test(rest)) return amount * cups * food.cup;

  // "1 (12 oz.) package", "1 can 400g"
  const inner = rest.match(new RegExp(`${NUMBER}\\s*(kg|g|oz|lb|ml)\\b`));
  if (inner) {
    const g = { kg: 1000, g: 1, oz: 28.35, lb: 453.6, ml: food.cup / 240 }[inner[2]]!;
    return amount * toNumber(inner[1]) * g;
  }
  if (/^(can|cans|tin|tins|jar|jars)\b/.test(rest)) {
    // Beans and chickpeas are weighed drained.
    return amount * (food.each >= 200 && food.each <= 450 ? food.each : 400);
  }
  if (/^(bunch|bunches|packet|pack|package)\b/.test(rest)) return food.each > 50 ? amount * food.each : amount * 30;
  if (/^(sprigs?|sprinking|leaves|leaf)\b/.test(rest)) return amount * 1;
  if (/^(slices?|rashers?)\b/.test(rest)) return amount * Math.min(food.each || 25, 45);
  if (/^(sticks?)\b/.test(rest) && food.item === 'butter') return amount * 113;
  if (food.each) {
    const size = /\blarge\b/.test(rest) ? 1.2 : /\bsmall\b/.test(rest) ? 0.7 : 1;
    return amount * food.each * size;
  }
  return undefined;
}

export function estimate(ingredients: { name: string; measure: string }[]): { total: Macros; coverage: number } {
  const total: Macros = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  let known = 0;
  for (const { name, measure } of ingredients) {
    const food = findFood(name);
    if (!food) continue;
    let grams = food.kcal === 0 ? 0 : toGrams(measure, food);
    if (grams === undefined) continue;
    // More than a cup of oil is for deep-frying, and most of it stays in the pan.
    if (food.fat === 100 && grams > 216) grams = 55;
    known++;
    total.kcal += (food.kcal * grams) / 100;
    total.protein += (food.protein * grams) / 100;
    total.carbs += (food.carbs * grams) / 100;
    total.fat += (food.fat * grams) / 100;
  }
  return { total, coverage: ingredients.length ? known / ingredients.length : 0 };
}
