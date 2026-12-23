export type Macros = { kcal: number; protein: number; carbs: number; fat: number };

export type Ingredient = { name: string; measure: string };

/** A recipe as it comes from a source, before we work anything out. */
export type RawRecipe = {
  id: string;
  title: string;
  category: string;
  area?: string;
  image?: string;
  link?: string;
  video?: string;
  servings?: number;
  minutes?: number;
  ingredients: Ingredient[];
  steps: string[];
  tools?: string[];
  source: 'starter' | 'themealdb';
};

export type RecipeIngredient = Ingredient & {
  /** What this counts as on the "My kitchen" list, e.g. "Chicken breast" counts as "chicken". */
  pantry: string;
};

export type Recipe = Omit<RawRecipe, 'ingredients' | 'tools'> & {
  ingredients: RecipeIngredient[];
  tools: string[];
  total: Macros;
  /** Share of ingredients (0 to 1) whose nutrition could be estimated. */
  coverage: number;
  servings: number;
  servingsKnown: boolean;
};

export type Goals = {
  maxKcal: string;
  minProtein: string;
  maxCarbs: string;
  maxFat: string;
};
