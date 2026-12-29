import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { REFRESH_AFTER_MS } from './config.ts';
import { ITEMS, type Place } from './data/foods.ts';
import { STARTER } from './data/starter.ts';
import { dayKey } from './lib/dates.ts';
import { addRecipes } from './lib/groceries.ts';
import { matchRecipe, type Filters, type Match } from './lib/match.ts';
import { downloadAll, searchOnline } from './lib/mealdb.ts';
import { FIRST_RUN, migrate, type Saved } from './lib/migrate.ts';
import { familyOf } from './lib/nutrition.ts';
import { foodIn } from './lib/parse.ts';
import { buildRecipe } from './lib/recipe.ts';
import type { RawRecipe, Recipe } from './types.ts';

const SAVED_KEY = 'my-kitchen-v1';
const ONLINE_KEY = 'online-recipes-v2';

export type OnlineStatus = 'loading' | 'ready' | 'partial' | 'offline' | 'preview';

/** The web preview runs where outside sites are blocked, so it reads a sample saved beside the page. */
export const PREVIEW = process.env.EXPO_PUBLIC_PREVIEW === '1';

type Store = Saved & {
  matches: Match[];
  byId: ReadonlyMap<string, Match>;
  /** True once there is more than salt and pepper in the kitchen. */
  kitchenReady: boolean;
  status: OnlineStatus;
  /** Families of what is owned, so red onions count when a recipe asks for white. */
  have: ReadonlySet<string>;
  haveTools: ReadonlySet<string>;
  placeOf: (item: string) => Place;
  refresh: () => void;
  search: (query: string) => Promise<void>;
  addIngredient: (item: string, place?: Place) => void;
  removeIngredient: (item: string) => void;
  /** For recipe checklists: unticking removes everything owned that stands in for it. */
  toggleFood: (item: string, family: string) => void;
  toggleTool: (name: string) => void;
  setFilters: (filters: Filters) => void;
  toggleFavorite: (recipeId: string) => void;
  planMeals: (meals: { day: string; recipeId: string }[]) => void;
  unplanMeal: (id: string) => void;
  shopFor: (recipes: Recipe[]) => void;
  toggleGrocery: (name: string) => void;
  removeGrocery: (name: string) => void;
  addToList: (text: string) => void;
  toggleListItem: (id: string) => void;
  removeListItem: (id: string) => void;
  /** Clears ticked items, putting the food in Your kitchen first if asked. */
  clearBought: (intoKitchen: boolean) => void;
  markCooked: (recipeId: string) => void;
  setServings: (id: string, servings: number) => void;
  saveRecipe: (recipe: RawRecipe) => void;
  deleteRecipe: (id: string) => void;
  addFolder: (name: string) => void;
  deleteFolder: (id: string) => void;
  toggleInFolder: (folderId: string, recipeId: string) => void;
  closeTip: (id: string) => void;
};

const Context = createContext<Store | null>(null);

export function useStore(): Store {
  const store = useContext(Context);
  if (!store) throw new Error('useStore needs StoreProvider');
  return store;
}

const flip = (list: string[], name: string) => (list.includes(name) ? list.filter((x) => x !== name) : [...list, name]);

export const newId = (kind: string) => `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved | null>(null);
  const [online, setOnline] = useState<Map<string, Recipe>>(new Map());
  const [status, setStatus] = useState<OnlineStatus>('loading');
  const raw = useRef(new Map<string, RawRecipe>());
  const busy = useRef(false);

  const add = useCallback((found: RawRecipe[]) => {
    for (const r of found) raw.current.set(r.id, r);
    setOnline((old) => {
      const next = new Map(old);
      for (const r of found) next.set(r.id, buildRecipe(r));
      return next;
    });
  }, []);

  const refresh = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setStatus('loading');
    const { failed } = await downloadAll(add);
    busy.current = false;
    setStatus(failed === 0 ? 'ready' : raw.current.size ? 'partial' : 'offline');
    if (raw.current.size) {
      // An incomplete download is stored as already old, so the next launch tries again.
      const at = failed === 0 ? Date.now() : 0;
      AsyncStorage.setItem(ONLINE_KEY, JSON.stringify({ at, recipes: [...raw.current.values()] })).catch(() => {});
    }
  }, [add]);

  useEffect(() => {
    (async () => {
      const [mine, cached] = await Promise.all(
        [SAVED_KEY, ONLINE_KEY].map((k) => AsyncStorage.getItem(k).then((v) => (v ? JSON.parse(v) : null)).catch(() => null)),
      );
      setSaved(migrate(mine));
      if (PREVIEW) {
        const sample = await fetch('recipes.json').then((r) => r.json()).catch(() => []);
        add(sample);
        return setStatus('preview');
      }
      if (cached?.recipes) add(cached.recipes);
      if (cached && Date.now() - cached.at < REFRESH_AFTER_MS) setStatus('ready');
      else refresh();
    })();
  }, [add, refresh]);

  useEffect(() => {
    if (saved) AsyncStorage.setItem(SAVED_KEY, JSON.stringify(saved)).catch(() => {});
  }, [saved]);

  const starter = useMemo(() => STARTER.map(buildRecipe), []);
  const mine = saved ?? FIRST_RUN;
  const own = useMemo(() => mine.myRecipes.map(buildRecipe), [mine.myRecipes]);
  const have = useMemo(() => new Set(mine.ingredients.map(familyOf)), [mine.ingredients]);
  const haveTools = useMemo(() => new Set(mine.tools), [mine.tools]);
  const matches = useMemo(
    () => [...own, ...online.values(), ...starter].map((r) => matchRecipe(r, { ingredients: have, tools: haveTools }, mine.servings[r.id])),
    [own, starter, online, have, haveTools, mine.servings],
  );
  const byId = useMemo(() => new Map(matches.map((m) => [m.recipe.id, m])), [matches]);

  if (!saved) return null;

  const change = (part: (s: Saved) => Partial<Saved>) => setSaved((s) => (s ? { ...s, ...part(s) } : s));
  const homeOf = (item: string): Place => ITEMS.get(item)?.place ?? 'pantry';

  return (
    <Context.Provider
      value={{
        ...saved,
        matches,
        byId,
        kitchenReady: saved.ingredients.some((i) => !['salt', 'black pepper'].includes(familyOf(i))),
        status,
        have,
        haveTools,
        placeOf: (item) => saved.places[item] ?? homeOf(item),
        refresh,
        search: async (query) => { if (!PREVIEW) add(await searchOnline(query)); },
        addIngredient: (item, place) =>
          change((s) => {
            const { [item]: _, ...places } = s.places;
            return { ingredients: [...new Set([...s.ingredients, item])], places: place && place !== homeOf(item) ? { ...places, [item]: place } : places };
          }),
        removeIngredient: (item) => change((s) => ({ ingredients: s.ingredients.filter((i) => i !== item) })),
        toggleFood: (item, family) =>
          change((s) => {
            const rest = s.ingredients.filter((i) => familyOf(i) !== family);
            return { ingredients: rest.length < s.ingredients.length ? rest : [...rest, item] };
          }),
        toggleTool: (name) => change((s) => ({ tools: flip(s.tools, name) })),
        setFilters: (filters) => change(() => ({ filters })),
        toggleFavorite: (id) => change((s) => ({ favorites: flip(s.favorites, id) })),
        planMeals: (meals) => change((s) => ({ plan: [...s.plan, ...meals.map((m) => ({ ...m, id: newId('meal') }))] })),
        unplanMeal: (id) => change((s) => ({ plan: s.plan.filter((p) => p.id !== id) })),
        shopFor: (recipes) => change((s) => ({ groceries: addRecipes(s.groceries, recipes, new Set(s.ingredients.map(familyOf))) })),
        toggleGrocery: (name) => change((s) => ({ groceries: s.groceries.map((g) => (g.name === name ? { ...g, done: !g.done } : g)) })),
        removeGrocery: (name) => change((s) => ({ groceries: s.groceries.filter((g) => g.name !== name) })),
        addToList: (text) =>
          change((s) => {
            const clean = text.trim().replace(/\s+/g, ' ');
            if (!clean || s.myList.some((i) => !i.done && i.text.toLowerCase() === clean.toLowerCase())) return {};
            return { myList: [...s.myList, { id: newId('item'), text: clean, done: false }] };
          }),
        toggleListItem: (id) => change((s) => ({ myList: s.myList.map((i) => (i.id === id ? { ...i, done: !i.done } : i)) })),
        removeListItem: (id) => change((s) => ({ myList: s.myList.filter((i) => i.id !== id) })),
        clearBought: (intoKitchen) =>
          change((s) => {
            const bought = [
              ...s.groceries.filter((g) => g.done).map((g) => g.name),
              ...s.myList.filter((i) => i.done).map((i) => foodIn(i.text)?.item).filter((i) => i !== undefined),
            ];
            return {
              groceries: s.groceries.filter((g) => !g.done),
              myList: s.myList.filter((i) => !i.done),
              ingredients: intoKitchen ? [...new Set([...s.ingredients, ...bought])] : s.ingredients,
            };
          }),
        markCooked: (id) => change((s) => ({ cooked: { ...s.cooked, [id]: [...(s.cooked[id] ?? []), dayKey(new Date())] } })),
        setServings: (id, n) => change((s) => ({ servings: { ...s.servings, [id]: n } })),
        saveRecipe: (recipe) => change((s) => ({ myRecipes: [recipe, ...s.myRecipes.filter((r) => r.id !== recipe.id)] })),
        deleteRecipe: (id) =>
          change((s) => ({
            myRecipes: s.myRecipes.filter((r) => r.id !== id),
            favorites: s.favorites.filter((f) => f !== id),
            plan: s.plan.filter((p) => p.recipeId !== id),
            folders: s.folders.map((f) => ({ ...f, recipeIds: f.recipeIds.filter((r) => r !== id) })),
          })),
        addFolder: (name) => change((s) => ({ folders: [...s.folders, { id: newId('folder'), name: name.trim(), recipeIds: [] }] })),
        deleteFolder: (id) => change((s) => ({ folders: s.folders.filter((f) => f.id !== id) })),
        toggleInFolder: (folderId, recipeId) =>
          change((s) => ({ folders: s.folders.map((f) => (f.id === folderId ? { ...f, recipeIds: flip(f.recipeIds, recipeId) } : f)) })),
        closeTip: (id) => change((s) => ({ tipsClosed: flip(s.tipsClosed, id) })),
      }}
    >
      {children}
    </Context.Provider>
  );
}
