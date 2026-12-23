import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FOODS, PANTRY_GROUPS } from '../src/data/foods.ts';
import { STARTER } from '../src/data/starter.ts';
import { TOOL_BY_NAME } from '../src/data/tools.ts';
import { byIngredientCount, closestMeals, findMeals, fitsGoals, matchRecipe, ownedTool } from '../src/lib/match.ts';
import { downloadAll, parseMeal } from '../src/lib/mealdb.ts';
import { estimate, findFood, pantryName, toGrams } from '../src/lib/nutrition.ts';
import { addDays, dayKey, dayName, weekFrom } from '../src/lib/dates.ts';
import { addByHand, addRecipes, bySection } from '../src/lib/groceries.ts';
import { buildRecipe, findTools, perServing } from '../src/lib/recipe.ts';

const grams = (measure: string, name: string) => Math.round(toGrams(measure, findFood(name)!)!);
const noGoals = { maxKcal: '', minProtein: '', maxCarbs: '', maxFat: '' };

test('reads amounts the ways recipes write them', () => {
  assert.equal(grams('500g', 'beef'), 500);
  assert.equal(grams('1 1/2 cups', 'flour'), 188);
  assert.equal(grams('1½ cups', 'flour'), 188);
  assert.equal(grams('½ lb', 'beef'), 227);
  assert.equal(grams('2 x 400g', 'chopped tomatoes'), 800);
  assert.equal(grams('1 (12 oz.)', 'pasta'), 340);
  assert.equal(grams('2 cans', 'chickpeas'), 480);
  assert.equal(grams('3 cloves', 'garlic'), 12);
  assert.equal(grams('2-3', 'eggs'), 125);
  assert.equal(grams('1 tbs', 'olive oil'), 14);
  assert.equal(grams('2 tblsp', 'olive oil'), 27);
  assert.equal(grams('1 litre', 'milk'), 1017);
  assert.equal(grams('Juice of 1', 'lemon'), 60);
  assert.equal(grams('2 large', 'potatoes'), 420);
  assert.equal(toGrams('some', findFood('beef')!), undefined);
});

test('picks the right food from a longer name', () => {
  assert.equal(pantryName('Coconut Milk'), 'coconut milk');
  assert.equal(pantryName('Peanut Butter'), 'peanut butter');
  assert.equal(pantryName('Chicken Stock'), 'stock');
  assert.equal(pantryName('Boneless Chicken Thighs'), 'chicken');
  assert.equal(pantryName('Black Pepper'), 'pepper');
  assert.equal(pantryName('Red Pepper'), 'bell peppers');
  assert.equal(pantryName('Dragon scales'), 'dragon scales');
});

test('every pantry item can be ticked, and every tickable item is real', () => {
  const shown = new Set(PANTRY_GROUPS.flatMap((g) => g.items));
  const real = new Set([...FOODS.values()].map((f) => f.pantry));
  assert.deepEqual([...real].filter((p) => !shown.has(p) && p !== 'water'), []);
  assert.deepEqual([...shown].filter((p) => !real.has(p)), []);
});

test('starter recipes are complete with believable macros', () => {
  for (const raw of STARTER) {
    const r = buildRecipe(raw);
    assert.equal(r.coverage, 1, r.title);
    for (const t of r.tools) assert.ok(TOOL_BY_NAME.has(t), `${r.title}: ${t}`);
    const m = perServing(r)!;
    assert.ok(m.kcal > 200 && m.kcal < 950, `${r.title}: ${m.kcal}`);
    const fromMacros = m.protein * 4 + m.carbs * 4 + m.fat * 9;
    assert.ok(Math.abs(fromMacros - m.kcal) / m.kcal < 0.2, `${r.title}: ${m.kcal} vs ${fromMacros}`);
  }
});

test('hides macros when too little is known', () => {
  assert.equal(estimate([{ name: 'dragon', measure: '1' }, { name: 'eggs', measure: '2' }]).coverage, 0.5);
  const r = buildRecipe({ id: 'x', title: 'x', category: 'x', source: 'themealdb', steps: ['Cook.'], ingredients: [{ name: 'dragon', measure: '1' }, { name: 'eggs', measure: '2' }] });
  assert.equal(perServing(r), undefined);
  assert.equal(matchRecipe(r, { ingredients: new Set(), tools: new Set() }, { ...noGoals, maxKcal: '900' }).fitsGoals, false);
});

test('copes with vague amounts, frying oil and big batches', () => {
  assert.equal(grams('Zest of 1', 'lemon'), 2);
  assert.equal(grams('Zest and juice of 1', 'lemon'), 60);
  assert.equal(grams('Bunch', 'coriander'), 15);
  assert.equal(grams('Splash', 'olive oil'), 10);
  assert.equal(toGrams('Chopped', findFood('onion')!), undefined);
  assert.ok(estimate([{ name: 'Vegetable Oil', measure: '1 L' }]).total.kcal < 500);
  const batch = buildRecipe({ id: 'x', title: 'x', category: 'Side', source: 'themealdb', steps: ['Bake.'], ingredients: [{ name: 'Flour', measure: '2 kg' }] });
  assert.equal(batch.servings, 7);
});

test('finds tools from the steps', () => {
  const tools = findTools(['Preheat the oven to 180C. Whisk the eggs in a bowl.', 'Fry the onions, then bake for 20 minutes.']);
  for (const t of ['Oven', 'Whisk', 'Mixing bowl', 'Stovetop', 'Frying pan']) assert.ok(tools.includes(t), t);
  assert.ok(!findTools(['Stir and chill.']).includes('Oven'));
});

test('stand-in tools count', () => {
  assert.equal(ownedTool('Wok', new Set(['Frying pan'])), 'Frying pan');
  assert.equal(ownedTool('Oven', new Set(['Frying pan'])), undefined);
});

test('goals are upper limits, except protein', () => {
  const m = { kcal: 500, protein: 30, carbs: 50, fat: 20 };
  assert.ok(fitsGoals(m, { maxKcal: '500', minProtein: '30', maxCarbs: '50', maxFat: '20' }));
  assert.ok(!fitsGoals(m, { ...noGoals, maxKcal: '499' }));
  assert.ok(!fitsGoals(m, { ...noGoals, minProtein: '31' }));
});

test('matching uses ingredients, tools and goals together', () => {
  const r = STARTER.map(buildRecipe);
  const kitchen = {
    ingredients: new Set(['eggs', 'spinach', 'feta', 'butter', 'pepper', 'oats', 'milk']),
    tools: new Set(['Stovetop', 'Frying pan', 'Mixing bowl', 'Whisk']),
  };
  const run = (goals: typeof noGoals, maxMissing: number, toolsOnly: boolean) =>
    findMeals(r.map((x) => matchRecipe(x, kitchen, goals)), { maxMissing, toolsOnly }).map((m) => m.recipe.title);
  assert.deepEqual(run(noGoals, 0, true), ['Spinach and feta omelette']);
  assert.deepEqual(run({ ...noGoals, maxKcal: '200' }, 0, true), []);
  assert.ok(!run(noGoals, 4, true).includes('Banana oat pancakes'));
  assert.ok(run(noGoals, 4, false).includes('Banana oat pancakes'));
});

const meal = {
  idMeal: '1', strMeal: 'Test Stew', strCategory: 'Beef', strArea: 'Irish', strMealThumb: 'https://x/y.jpg', strSource: '',
  strInstructions: 'STEP 1\r\nChop the onion.\r\n\r\nSTEP 2\r\n2. Simmer in a large pot.\r\n',
  strIngredient1: 'Beef', strMeasure1: '1kg', strIngredient2: 'Onion', strMeasure2: '2 ', strIngredient3: '', strMeasure3: ' ', strIngredient4: null, strMeasure4: null,
};

test('reads a recipe from TheMealDB', () => {
  const r = parseMeal(meal)!;
  assert.deepEqual(r.steps, ['Chop the onion.', 'Simmer in a large pot.']);
  assert.deepEqual(r.ingredients, [{ name: 'Beef', measure: '1kg' }, { name: 'Onion', measure: '2' }]);
  assert.ok(buildRecipe(r).tools.includes('Large pot'));
});

test('downloads every letter, and stops early when offline', async () => {
  const real = globalThis.fetch;
  try {
    const seen: string[] = [];
    globalThis.fetch = (async (url: string) => {
      seen.push(url.slice(-1));
      return new Response(JSON.stringify({ meals: url.endsWith('b') ? [meal] : null }));
    }) as typeof fetch;
    let got = 0;
    assert.deepEqual(await downloadAll((r) => { got += r.length; }), { failed: 0 });
    assert.equal(seen.length, 26);
    assert.equal(got, 1);

    let calls = 0;
    globalThis.fetch = (async () => { calls++; throw new Error('offline'); }) as typeof fetch;
    assert.deepEqual(await downloadAll(() => {}), { failed: 26 });
    assert.equal(calls, 4);
  } finally {
    globalThis.fetch = real;
  }
});

test('closest recipes: fewest things to buy first, seasonings count less', () => {
  const make = (id: string, foods: string[]) =>
    buildRecipe({ id, title: id, category: 'x', source: 'themealdb', steps: ['Stir.'], ingredients: foods.map((name) => ({ name, measure: '1' })) });
  const have = new Set(['salt', 'eggs', 'rice', 'onions', 'butter']);
  const recipes = [
    make('two to buy', ['eggs', 'rice', 'onions', 'butter', 'beef', 'peas']),
    make('only salt', ['salt', 'beef']),
    make('mostly missing', ['eggs', 'beef', 'peas', 'carrots']),
    make('one spice to buy', ['eggs', 'rice', 'cumin']),
    make('one to buy', ['eggs', 'rice', 'peas']),
    make('all here', ['eggs', 'rice']),
  ];
  const run = (goals = noGoals, useGoals = false) =>
    closestMeals(recipes.map((r) => matchRecipe(r, { ingredients: have, tools: new Set() }, goals)), have, { toolsOnly: false, useGoals });
  assert.deepEqual(run().map((m) => m.recipe.title), ['all here', 'one spice to buy', 'one to buy', 'two to buy', 'mostly missing']);
  assert.deepEqual([run()[2].haveCount, run()[2].needCount], [2, 3]);
  assert.equal(run({ ...noGoals, maxKcal: '1' }, false).length, 5);
  assert.equal(run({ ...noGoals, minProtein: '9999' }, true).length, 0);
});

test('filters by number of ingredients', () => {
  const all = STARTER.map((r) => matchRecipe(buildRecipe(r), { ingredients: new Set(), tools: new Set() }, noGoals));
  const counts = (from: string, to: string) => byIngredientCount(all, from, to).map((m) => m.recipe.ingredients.length);
  assert.equal(counts('', '').length, all.length);
  assert.ok(counts('', '6').length > 0 && counts('', '6').every((n) => n <= 6));
  assert.ok(counts('9', '').every((n) => n >= 9));
  assert.ok(counts('7', '7').length > 0 && counts('7', '7').every((n) => n === 7));
  assert.deepEqual(counts('', '9'), [...counts('', '9')].sort((a, b) => a - b));
  assert.deepEqual(counts('9', '3'), []);
});

test('planner days cross months and years', () => {
  assert.equal(dayKey(new Date(2026, 11, 23, 23, 59)), '2026-12-23');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2027-03-01', -1), '2027-02-28');
  assert.deepEqual(weekFrom('2026-12-29').slice(2, 4), ['2026-12-31', '2027-01-01']);
  assert.equal(new Set(weekFrom('2027-03-11')).size, 7);
  assert.deepEqual(['2026-12-23', '2026-12-24', '2026-12-25'].map((d) => dayName(d, '2026-12-23')), ['Today', 'Tomorrow', 'Friday']);
});

test('grocery list skips what you have and merges recipes', () => {
  const [omelette, pancakes] = ['Spinach and feta omelette', 'Banana oat pancakes'].map((t) => buildRecipe(STARTER.find((r) => r.title === t)!));
  let list = addRecipes([], [omelette, pancakes], new Set(['butter', 'pepper']));
  assert.ok(!list.some((i) => i.name === 'butter'));
  assert.deepEqual(list.find((i) => i.name === 'eggs')!.uses.map((u) => u.measure), ['3', '2']);
  assert.deepEqual(addRecipes(list, [omelette], new Set(['butter', 'pepper'])), list);
  list = addByHand(addByHand(list, 'Spaghetti'), 'pasta');
  assert.equal(list.filter((i) => i.name === 'pasta').length, 1);
  assert.equal(addByHand(list, '  ').length, list.length);
  list = addByHand(list, 'paper towels');
  assert.equal(bySection(list).at(-1)!.title, 'Other');
  assert.equal(bySection(list).flatMap((x) => x.data).length, list.length);
});
