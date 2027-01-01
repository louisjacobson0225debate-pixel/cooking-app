import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import type { Place } from './data/foods.ts';
import { sharedLink } from './lib/importer.ts';
import type { Match } from './lib/match.ts';
import { PREVIEW } from './store.tsx';
import type { RawRecipe } from './types.ts';

export type TabId = 'explore' | 'planner' | 'grocery' | 'chat' | 'cookbook';

/** Screens that open on top of the tabs. */
export type Screen =
  | { name: 'recipe'; id: string }
  | { name: 'cook'; id: string }
  | { name: 'kitchen'; place?: Place | 'tools' }
  | { name: 'filters' }
  | { name: 'lesson'; id: string }
  | { name: 'framework'; id: string }
  | { name: 'mealPlan'; id: string }
  | { name: 'pickMeal'; day: string }
  | { name: 'pickFood' }
  | { name: 'newRecipe'; id?: string; draft?: RawRecipe }
  | { name: 'addLink'; link?: string }
  | { name: 'folder'; id: string }
  | { name: 'folders'; recipeId: string }
  /** Any list of recipes. `pick` runs again whenever the kitchen changes. */
  | { name: 'list'; title: string; about?: string; pick: (matches: Match[]) => Match[] };

type Nav = {
  tab: TabId;
  stack: Screen[];
  open: (screen: Screen) => void;
  /** Opens a screen in place of the one on top. */
  swap: (screen: Screen) => void;
  back: () => void;
  goTo: (tab: TabId) => void;
};

const Context = createContext<Nav | null>(null);

export const useNav = (): Nav => {
  const nav = useContext(Context);
  if (!nav) throw new Error('useNav needs NavProvider');
  return nav;
};

/** On the website, the browser's own back button and swipe should close the top screen. */
const BROWSER = Platform.OS === 'web' && !PREVIEW;

export function NavProvider({ children }: { children: ReactNode }) {
  const [tab, setTab] = useState<TabId>('explore');
  const [stack, setStack] = useState<Screen[]>([]);

  useEffect(() => {
    if (!BROWSER) return;
    const onBack = (e: PopStateEvent) => setStack((s) => s.slice(0, e.state?.depth ?? 0));
    // Opened from the share menu with a link to save. Clean the address so a reload doesn't add it twice.
    const link = sharedLink(window.location.search);
    if (link) {
      window.history.replaceState(null, '', window.location.pathname);
      window.history.pushState({ depth: 1 }, '');
      setTab('cookbook');
      setStack([{ name: 'addLink', link }]);
    }
    window.addEventListener('popstate', onBack);
    return () => window.removeEventListener('popstate', onBack);
  }, []);

  return (
    <Context.Provider
      value={{
        tab,
        stack,
        open: (screen) => {
          if (BROWSER) window.history.pushState({ depth: stack.length + 1 }, '');
          setStack([...stack, screen]);
        },
        swap: (screen) => setStack([...stack.slice(0, -1), screen]),
        back: () => {
          if (BROWSER) window.history.back();
          else setStack(stack.slice(0, -1));
        },
        goTo: (next) => {
          setTab(next);
          if (BROWSER && stack.length) window.history.go(-stack.length);
          else setStack([]);
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
