/**
 * TheMealDB's free key "1" is for development and personal use.
 * Before publishing on the App Store, get a supporter key from themealdb.com and put it here.
 */
export const MEALDB_KEY = '1';
export const MEALDB_BASE = `https://www.themealdb.com/api/json/v1/${MEALDB_KEY}`;

/** How long downloaded recipes are kept before being refreshed. */
export const REFRESH_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

/** Below this share of recognised ingredients, macros are hidden instead of guessed. */
export const MIN_COVERAGE = 0.7;
