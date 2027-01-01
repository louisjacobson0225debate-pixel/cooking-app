import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CATALOG, FOODS, ITEMS } from '../src/data/foods.ts';
import { defaultChoices, FRAMEWORKS, toRecipe } from '../src/data/frameworks.ts';
import { LESSON_BY_ID, LESSONS } from '../src/data/lessons.ts';
import { STARTER } from '../src/data/starter.ts';
import { TOOL_BY_NAME } from '../src/data/tools.ts';
import { answer } from '../src/lib/helper.ts';
import { applyFilters, closestMeals, fitsGoals, matchRecipe, NO_FILTERS, ownedTool, unlockers } from '../src/lib/match.ts';
import { downloadAll, parseMeal } from '../src/lib/mealdb.ts';
import { estimate, findFood, familyOf, itemName, toGrams } from '../src/lib/nutrition.ts';
import { findLink, fromPage, fromText, fromVideoPage, linkKind, readLink, sharedLink, youtubeId } from '../src/lib/importer.ts';
import { addDays, dayKey, dayName, weekFrom } from '../src/lib/dates.ts';
import { addRecipes, bySection } from '../src/lib/groceries.ts';
import { FIRST_RUN, migrate } from '../src/lib/migrate.ts';
import { foodIn, parseIngredient } from '../src/lib/parse.ts';
import { MEAL_PLANS, pickWeek } from '../src/lib/plans.ts';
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
  assert.equal(itemName('Coconut Milk'), 'coconut milk');
  assert.equal(itemName('Peanut Butter'), 'peanut butter');
  assert.equal(itemName('Chicken Stock'), 'chicken stock');
  assert.equal(itemName('Boneless Chicken Thighs'), 'chicken thighs');
  assert.equal(itemName('Black Pepper'), 'black pepper');
  assert.equal(familyOf(itemName('Red Pepper')), 'bell peppers');
  assert.equal(itemName('Pepper'), 'black pepper');
  assert.equal(familyOf(itemName('Peppers')), 'bell peppers');
  assert.equal(itemName('Dragon scales'), 'dragon scales');
});

test('kinds of onion are separate items that can stand in for each other', () => {
  const kinds = ['white onions', 'yellow onions', 'red onions', 'green onions'];
  assert.deepEqual(kinds.map((k) => itemName(k)), kinds);
  assert.deepEqual(kinds.map(familyOf), ['onions', 'onions', 'onions', 'green onions']);
  assert.equal(itemName('Scallions'), 'green onions');
});

test('every item that can be ticked appears once in its place and has a family', () => {
  for (const groups of Object.values(CATALOG)) {
    const inPlace = groups.flatMap((g) => g.items);
    assert.equal(new Set(inPlace).size, inPlace.length);
  }
  const shown = new Set(Object.values(CATALOG).flat().flatMap((g) => g.items));
  assert.ok(shown.size > 350);
  for (const item of shown) assert.ok(ITEMS.get(item)?.family, item);
  assert.ok([...FOODS.values()].every((f) => f.item === 'water' || ITEMS.has(f.item)));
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
  const match = matchRecipe(r, { ingredients: new Set(), tools: new Set() });
  assert.equal(applyFilters([match], new Set(), { ...NO_FILTERS, goals: { ...noGoals, maxKcal: '900' } }).length, 0);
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
    ingredients: new Set(['eggs', 'baby spinach', 'feta', 'butter', 'black pepper', 'oats', 'milk'].map((n) => familyOf(itemName(n)))),
    tools: new Set(['Stovetop', 'Frying pan', 'Mixing bowl', 'Whisk']),
  };
  const run = (part: Partial<typeof NO_FILTERS>) =>
    applyFilters(r.map((x) => matchRecipe(x, kitchen)), kitchen.ingredients, { ...NO_FILTERS, ...part }).map((m) => m.recipe.title);
  assert.deepEqual(run({ maxMissing: 0, toolsOnly: true }), ['Spinach and feta omelette']);
  assert.deepEqual(run({ maxMissing: 0, toolsOnly: true, goals: { ...noGoals, maxKcal: '200' } }), []);
  assert.ok(!run({ maxMissing: 4, toolsOnly: true }).includes('Banana oat pancakes'));
  assert.ok(run({ maxMissing: 4 }).includes('Banana oat pancakes'));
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
  const got = closestMeals(recipes.map((r) => matchRecipe(r, { ingredients: have, tools: new Set() })), have);
  assert.deepEqual(got.map((m) => m.recipe.title), ['all here', 'one spice to buy', 'one to buy', 'two to buy', 'mostly missing']);
  assert.deepEqual([got[2].haveCount, got[2].needCount], [2, 3]);
});

test('filters by number of ingredients', () => {
  const all = STARTER.map((r) => matchRecipe(buildRecipe(r), { ingredients: new Set(), tools: new Set() }));
  const counts = (from: string, to: string) => applyFilters(all, new Set(), { ...NO_FILTERS, from, to, sort: 'short' }).map((m) => m.recipe.ingredients.length);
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
  const have = new Set(['butter', 'black pepper']);
  const list = addRecipes([], [omelette, pancakes], have);
  assert.ok(!list.some((i) => i.name === 'butter'));
  assert.deepEqual(list.find((i) => i.name === 'eggs')!.uses.map((u) => u.measure), ['3', '2']);
  assert.deepEqual(addRecipes(list, [omelette], have), list);
  const sections = bySection([...list.map((i) => i.name), 'paper towels'], (n) => n);
  assert.deepEqual(sections.at(-1), { title: 'Everything else', data: ['paper towels'] });
  assert.equal(sections.flatMap((x) => x.data).length, list.length + 1);
});

test('reads what people type on their own list', () => {
  assert.deepEqual(parseIngredient('2 lb chicken thighs'), { measure: '2 lb', name: 'chicken thighs' });
  assert.deepEqual(parseIngredient('1 1/2 cups of milk'), { measure: '1 1/2 cups', name: 'milk' });
  assert.deepEqual(parseIngredient('- 3 red onions'), { measure: '3', name: 'red onions' });
  assert.deepEqual(parseIngredient('garlic'), { measure: '', name: 'garlic' });
  assert.deepEqual(parseIngredient('apples'), { measure: '', name: 'apples' });
  assert.equal(foodIn('2 lb chicken thighs')?.item, 'chicken thighs');
  assert.equal(foodIn('paper towels'), undefined);
});

test('keeps what earlier versions saved', () => {
  const now = migrate({
    ingredients: ['salt', 'pepper', 'eggs', 'onions', 'dried herbs'], tools: ['Oven'], favorites: ['mealdb-1'], options: { maxMissing: 2, toolsOnly: true },
    groceries: [{ name: 'eggs', uses: [{ recipe: 'Omelette', measure: '3' }], done: false }, { name: 'paper towels', uses: [], done: true }],
  });
  assert.deepEqual(now.ingredients.map(familyOf), ['salt', 'black pepper', 'eggs', 'onions', 'dried oregano', 'dried thyme', 'bay leaves', 'italian seasoning']);
  assert.deepEqual([now.tools, now.favorites, now.filters], [['Oven'], ['mealdb-1'], NO_FILTERS]);
  assert.deepEqual(now.groceries.map((g) => g.name), ['eggs']);
  assert.deepEqual(now.myList.map((i) => [i.text, i.done]), [['paper towels', true]]);
  assert.deepEqual(migrate(now), now);
  assert.deepEqual(migrate(null), FIRST_RUN);
});

test('lessons link to real lessons and foods, and cover the five tastes', () => {
  assert.deepEqual(LESSONS.filter((l) => l.section === 'taste').map((l) => l.title), ['Salty', 'Sour', 'Sweet', 'Bitter', 'Umami']);
  assert.equal(LESSON_BY_ID.size, LESSONS.length);
  for (const l of LESSONS) {
    for (const id of l.see) assert.ok(LESSON_BY_ID.has(id), `${l.id}: ${id}`);
    for (const f of l.foods ?? []) assert.ok(ITEMS.has(f), `${l.id}: ${f}`);
  }
});

test('every framework option has macros, and builds a believable recipe', () => {
  for (const f of FRAMEWORKS) {
    for (const p of f.parts) for (const o of p.options) {
      const food = findFood(o.name);
      assert.ok(food && toGrams(o.measure, food) !== undefined, `${f.title}: ${o.measure} ${o.name}`);
    }
    for (const id of f.lessons) assert.ok(LESSON_BY_ID.has(id), id);
    for (const t of f.tools) assert.ok(TOOL_BY_NAME.has(t), t);
    for (const i of f.named) assert.ok(f.parts[i], f.title);
    const r = buildRecipe(toRecipe(f, defaultChoices(f), 'x'));
    assert.equal(r.coverage, 1, f.title);
    if (f.category !== 'Sauce') assert.ok(perServing(r)!.kcal > 300 && perServing(r)!.kcal < 1100, `${f.title}: ${perServing(r)!.kcal}`);
  }
});

test('finds what to buy to open up the most recipes', () => {
  const make = (id: string, foods: string[]) => buildRecipe({ id, title: id, category: 'x', source: 'mine', steps: ['Stir.'], ingredients: foods.map((name) => ({ name, measure: '1' })) });
  const have = new Set(['eggs']);
  const list = [make('a', ['eggs', 'red onions']), make('b', ['eggs', 'white onions']), make('c', ['eggs', 'butter']), make('d', ['beef', 'butter'])].map((r) => matchRecipe(r, { ingredients: have, tools: new Set() }));
  assert.deepEqual(unlockers(list).map((u) => [u.family, u.count]), [['onions', 2], ['butter', 1]]);
});

test('meal plans hold up to seven different dinners', () => {
  const all = STARTER.map((r) => matchRecipe(buildRecipe(r), { ingredients: new Set(), tools: new Set() }));
  for (const p of MEAL_PLANS) {
    const week = pickWeek(p, all);
    assert.ok(week.length <= 7);
    assert.equal(new Set(week.map((m) => m.recipe.id)).size, week.length);
  }
});

test('the kitchen helper answers what it can and says when it cannot', () => {
  const have = new Set(['eggs']);
  const all = STARTER.map((r) => matchRecipe(buildRecipe(r), { ingredients: have, tools: new Set() }));
  const ask = (q: string) => answer(q, all, have);
  assert.match(ask('What temperature is chicken done?').text, /165°F/);
  assert.match(ask('is pork safe at 145').text, /145°F/);
  assert.match(ask('What can I use instead of buttermilk?').text, /lemon juice/);
  assert.match(ask('2 cups flour in grams').text, /about 250 grams/);
  assert.match(ask('how many is 3 tablespoons in teaspoons').text, /9 teaspoons/);
  assert.equal(ask('What is umami?').lessons![0], 'umami');
  assert.equal(ask('How do I sear?').lessons![0], 'sear');
  assert.equal(ask('how do I sear a steak').lessons![0], 'sear');
  assert.ok(ask('What can I make?').recipes!.length);
  assert.ok(ask('eggs and spinach').recipes!.length);
  assert.match(ask('who won the game').text, /don’t know/);
});

test('finds the link in whatever was pasted or shared', () => {
  assert.equal(findLink('Look! https://www.instagram.com/reel/ABC123/?igsh=xx==, so good'), 'https://www.instagram.com/reel/ABC123/');
  assert.equal(findLink('www.bbcgoodfood.com/recipes/lasagne'), 'https://www.bbcgoodfood.com/recipes/lasagne');
  for (const bad of ['no link here', 'https://localhost/x', 'http://192.168.1.1/x', 'https://router.local/x', 'javascript:alert(1)']) assert.equal(findLink(bad), undefined, bad);
  assert.equal(sharedLink('?add=https://www.youtube.com/watch?v=dQw4w9WgXcQ&si=abc'), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(sharedLink('?add=https%3A%2F%2Fyoutu.be%2FdQw4w9WgXcQ%3Fsi%3Dx'), 'https://youtu.be/dQw4w9WgXcQ');
  assert.equal(sharedLink('?title=Soup&text=look%20https%3A%2F%2Fexample.com%2Fsoup'), 'https://example.com/soup');
  assert.equal(sharedLink(''), undefined);
  assert.deepEqual(['https://www.instagram.com/p/a/', 'https://m.youtube.com/watch?v=a', 'https://notyoutube.com/a'].map(linkKind), ['instagram', 'youtube', 'web']);
  for (const u of ['https://youtu.be/dQw4w9WgXcQ', 'https://www.youtube.com/shorts/dQw4w9WgXcQ', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ']) assert.equal(youtubeId(u), 'dQw4w9WgXcQ');
});

const CAPTION = `CREAMY TUSCAN CHICKEN 🔥🍗
Save this for later!! 480 calories

Ingredients (serves 4):
• 2 chicken breasts
• ½ cup heavy cream
Garlic - 3 cloves
For the sauce:
• salt to taste

Instructions:
1. Sear the chicken until golden
on both sides.
2. Add the cream and simmer for
10 minutes.

Follow @cook for more!
#dinner #easy`;

test('reads a recipe from a caption', () => {
  const r = fromText(CAPTION);
  assert.equal(r.title, 'Creamy tuscan chicken');
  assert.equal(r.servings, 4);
  assert.deepEqual(r.ingredients, [{ measure: '2', name: 'chicken breasts' }, { measure: '½ cup', name: 'heavy cream' }, { measure: '3 cloves', name: 'Garlic' }, { measure: '', name: 'salt to taste' }]);
  assert.deepEqual(r.steps, ['Sear the chicken until golden on both sides.', 'Add the cream and simmer for 10 minutes.']);

  const flat = fromText('Banana pancakes! Ingredients: 2 bananas, 2 eggs, 1/2 cup oats. Directions: Mash the bananas. Mix it all. Fry until golden. #yum');
  assert.deepEqual([flat.title, flat.ingredients.length, flat.steps.length], ['Banana pancakes', 3, 3]);

  const bare = fromText('Crispy potatoes\n1 lb baby potatoes\n3 tbsp olive oil\n1. Boil the potatoes.\n2. Roast for 25 min.');
  assert.deepEqual([bare.title, bare.ingredients.length, bare.steps], ['Crispy potatoes', 2, ['Boil the potatoes.', 'Roast for 25 min.']]);

  assert.deepEqual(fromText('The best lasagna ever! Recipe in my bio #lasagna').ingredients, []);
});

test('reads a recipe website and video pages', async () => {
  const page = (data: object) => `<html><script type="application/ld+json">${JSON.stringify(data)}</script></html>`;
  const soup = fromPage(page({ '@graph': [{ '@type': 'WebPage' }, {
    '@type': ['Recipe'], name: 'Mum&#39;s soup', recipeYield: ['6', '6 servings'], totalTime: 'PT1H15M', image: [{ url: 'http://x.com/a.jpg' }],
    recipeIngredient: ['2 cups chicken stock', '1 onion &amp; 1 carrot'],
    recipeInstructions: [{ '@type': 'HowToSection', itemListElement: [{ '@type': 'HowToStep', text: '<p>Chop.</p>' }] }, [{ text: 'Simmer.' }], 'Serve.'],
  }] }))!;
  assert.deepEqual([soup.title, soup.servings, soup.minutes, soup.image], ["Mum's soup", 6, 75, 'https://x.com/a.jpg']);
  assert.deepEqual(soup.ingredients, [{ measure: '2 cups', name: 'chicken stock' }, { measure: '1', name: 'onion & 1 carrot' }]);
  assert.deepEqual(soup.steps, ['Chop.', 'Simmer.', 'Serve.']);
  assert.equal(fromPage(page({ '@type': 'Article' })), undefined);

  const youtube = `<meta property="og:title" content="Tuscan chicken &amp; rice"><script>var a={"shortDescription":${JSON.stringify(CAPTION)}}</script>`;
  assert.equal(fromVideoPage(youtube, 'youtube')!.title, 'Tuscan chicken & rice');
  const instagram = `<meta property="og:title" content='A Cook on Instagram: "${CAPTION}"'>`;
  assert.equal(fromVideoPage(instagram, 'instagram')!.ingredients.length, 4);

  const real = globalThis.fetch;
  try {
    let asked = '';
    globalThis.fetch = (async (url: string) => { asked = url; return new Response(youtube); }) as typeof fetch;
    const r = (await readLink('https://youtu.be/dQw4w9WgXcQ'))!;
    assert.equal(asked, 'https://r.jina.ai/https://youtu.be/dQw4w9WgXcQ');
    assert.deepEqual([r.video, r.image, r.steps.length], ['https://youtu.be/dQw4w9WgXcQ', 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg', 2]);
    globalThis.fetch = (async () => new Response('Log in to Instagram')) as typeof fetch;
    assert.equal(await readLink('https://www.instagram.com/p/a/'), undefined);
    globalThis.fetch = (async () => new Response('', { status: 401 })) as typeof fetch;
    await assert.rejects(readLink('https://example.com/soup'));
  } finally {
    globalThis.fetch = real;
  }
});
