import { findFood } from './nutrition.ts';
import type { Ingredient } from '../types.ts';

const NUMBER = String.raw`(?:\d+\s+\d+/\d+|\d+/\d+|\d*\.?\d+\s*[½¼¾⅓⅔]?|[½¼¾⅓⅔]|a|an|some)`;
const UNIT = String.raw`(?:cups?|tablespoons?|tbsps?|teaspoons?|tsps?|ounces?|oz|pounds?|lbs?|kilos?|kg|grams?|g|ml|millilit(?:er|re)s?|lit(?:er|re)s?|l|quarts?|pints?|cans?|tins?|jars?|cloves?|slices?|sprigs?|bunch(?:es)?|pinch(?:es)?|handfuls?|packs?|packets?|bags?|bottles?|boxes|box|sticks?|heads?|stalks?|fillets?|dozen)`;
const LINE = new RegExp(`^(${NUMBER}(?:\\s*-\\s*${NUMBER})?(?:\\s*x\\s+)?\\s*(?:${UNIT}\\b\\.?)?)\\s+(?:of\\s+)?(.+)$`, 'i');

/** Splits "2 cups jasmine rice" into an amount and a name. */
export function parseIngredient(line: string): Ingredient {
  const text = line.trim().replace(/^[-•*]\s*/, '').replace(/\s+/g, ' ');
  const m = text.match(LINE);
  return m ? { measure: m[1].trim(), name: m[2].trim() } : { measure: '', name: text };
}

/** The app's name for the food in something typed by hand, or undefined for things like paper towels. */
export const foodIn = (text: string) => findFood(parseIngredient(text).name);
