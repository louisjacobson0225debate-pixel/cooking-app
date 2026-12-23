import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { REFRESH_AFTER_MS } from './config.ts';
import { STARTER } from './data/starter.ts';
import { dayKey } from './lib/dates.ts';
import { addByHand, addRecipes, type GroceryItem } from './lib/groceries.ts';
import { matchRecipe, type Match, type MatchOptions } from './lib/match.ts';
import { downloadAll, searchOnline } from './lib/mealdb.ts';
import { buildRecipe } from './lib/recipe.ts';
import type { Goals, RawRecipe, Recipe } from './types.ts';

export type FindBy = 'macros' | 'kitchen';

export type PlannedMeal = { id: string; day: string; recipeId: string };

type Saved = {
  ingredients: string[];
  tools: string[];
  goals: Goals;
  options: MatchOptions;
  servings: Record<string, number>;
  findBy: FindBy;
  closestUsesGoals: boolean;
  favorites: string[];
  plan: PlannedMeal[];
  groceries: GroceryItem[];
  /** Days each recipe was cooked, oldest first. */
  cooked: Record<string, string[]>;
};

const FIRST_RUN: Saved = {
  ingredients: ['salt', 'pepper'],
  tools: [],
  goals: { maxKcal: '', minProtein: '', maxCarbs: '', maxFat: '' },
  options: { maxMissing: 2, toolsOnly: true },
  servings: {},
  findBy: 'macros',
  closestUsesGoals: false,
  favorites: [],
  plan: [],
  groceries: [],
  cooked: {},
};

const SAVED_KEY = 'my-kitchen-v1';
const ONLINE_KEY = 'online-recipes-v2';

export type OnlineStatus = 'loading' | 'ready' | 'partial' | 'offline' | 'preview';

/** The web preview runs where outside sites are blocked, so it reads a sample saved beside the page. */
const PREVIEW = process.env.EXPO_PUBLIC_PREVIEW === '1';

type Store = Saved & {
  matches: Match[];
  /** True once the user has said what food and tools they have. */
  kitchenReady: boolean;
  onlineCount: number;
  status: OnlineStatus;
  have: ReadonlySet<string>;
  haveTools: ReadonlySet<string>;
  refresh: () => void;
  search: (query: string) => Promise<void>;
  toggleIngredient: (name: string) => void;
  toggleTool: (name: string) => void;
  setGoals: (goals: Goals) => void;
  setOptions: (options: MatchOptions) => void;
  toggleFavorite: (recipeId: string) => void;
  planMeal: (day: string, recipeId: string) => void;
  unplanMeal: (id: string) => void;
  shopFor: (recipes: Recipe[]) => void;
  addGrocery: (text: string) => void;
  toggleGrocery: (name: string) => void;
  /** Clears ticked items, putting them in My kitchen first if asked. */
  clearBought: (intoKitchen: boolean) => void;
  markCooked: (recipeId: string) => void;
  setFindBy: (findBy: FindBy) => void;
  setClosestUsesGoals: (on: boolean) => void;
  setServings: (id: string, servings: number) => void;
};

const Context = createContext<Store | null>(null);

export function useStore(): Store {
  const store = useContext(Context);
  if (!store) throw new Error('useStore needs StoreProvider');
  return store;
}

const flip = (list: string[], name: string) =>
  list.includes(name) ? list.filter((x) => x !== name) : [...list, name];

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
      setSaved({ ...FIRST_RUN, ...mine });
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
  const have = useMemo(() => new Set(mine.ingredients), [mine.ingredients]);
  const haveTools = useMemo(() => new Set(mine.tools), [mine.tools]);
  const matches = useMemo(
    () =>
      [...online.values(), ...starter].map((r) =>
        matchRecipe(r, { ingredients: have, tools: haveTools }, mine.goals, mine.servings[r.id]),
      ),
    [starter, online, have, haveTools, mine.goals, mine.servings],
  );

  if (!saved) return null;

  const change = (part: (s: Saved) => Partial<Saved>) => setSaved((s) => (s ? { ...s, ...part(s) } : s));

  return (
    <Context.Provider
      value={{
        ...saved,
        matches,
        kitchenReady: saved.ingredients.length > 2 && saved.tools.length > 0,
        onlineCount: online.size,
        status,
        have,
        haveTools,
        refresh,
        search: async (query) => { if (!PREVIEW) add(await searchOnline(query)); },
        toggleIngredient: (name) => change((s) => ({ ingredients: flip(s.ingredients, name) })),
        toggleTool: (name) => change((s) => ({ tools: flip(s.tools, name) })),
        setGoals: (goals) => change(() => ({ goals })),
        setOptions: (options) => change(() => ({ options })),
        toggleFavorite: (id) => change((s) => ({ favorites: flip(s.favorites, id) })),
        planMeal: (day, recipeId) =>
          change((s) => ({ plan: [...s.plan, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, day, recipeId }] })),
        unplanMeal: (id) => change((s) => ({ plan: s.plan.filter((p) => p.id !== id) })),
        shopFor: (recipes) => change((s) => ({ groceries: addRecipes(s.groceries, recipes, new Set(s.ingredients)) })),
        addGrocery: (text) => change((s) => ({ groceries: addByHand(s.groceries, text) })),
        toggleGrocery: (name) =>
          change((s) => ({ groceries: s.groceries.map((g) => (g.name === name ? { ...g, done: !g.done } : g)) })),
        clearBought: (intoKitchen) =>
          change((s) => {
            const bought = s.groceries.filter((g) => g.done).map((g) => g.name);
            return {
              groceries: s.groceries.filter((g) => !g.done),
              ingredients: intoKitchen ? [...new Set([...s.ingredients, ...bought])] : s.ingredients,
            };
          }),
        markCooked: (id) => change((s) => ({ cooked: { ...s.cooked, [id]: [...(s.cooked[id] ?? []), dayKey(new Date())] } })),
        setFindBy: (findBy) => change(() => ({ findBy })),
        setClosestUsesGoals: (closestUsesGoals) => change(() => ({ closestUsesGoals })),
        setServings: (id, n) => change((s) => ({ servings: { ...s.servings, [id]: n } })),
      }}
    >
      {children}
    </Context.Provider>
  );
}
