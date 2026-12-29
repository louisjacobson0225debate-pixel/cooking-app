import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, View, type TextInputInstance } from 'react-native';
import { PLACES } from '../data/foods.ts';
import { FRAMEWORKS } from '../data/frameworks.ts';
import { LESSONS } from '../data/lessons.ts';
import { dayKey } from '../lib/dates.ts';
import { applyFilters, filterCount, matchesText, unlockers, type Match } from '../lib/match.ts';
import { familyOf } from '../lib/nutrition.ts';
import { COLLECTIONS, MEAL_PLANS, pickWeek } from '../lib/plans.ts';
import { useNav } from '../nav.tsx';
import { useStore } from '../store.tsx';
import { BAR_SPACE, Button, Chip, Empty, Heading, Picture, plural, Rail, RecipeCard, RoundButton, s, SearchBox, Tabs, type Icon } from '../ui/parts.tsx';
import { Drawing } from '../ui/Drawing.tsx';
import { color, display, placeTint } from '../ui/theme.ts';
import { placeName } from './Kitchen.tsx';
import { FrameworkCard, Frameworks, Fundamentals } from './Learn.tsx';

const TABS = [['forYou', 'For you'], ['recipes', 'Recipes'], ['frameworks', 'Frameworks'], ['collections', 'Collections'], ['fundamentals', 'Fundamentals'], ['plans', 'Meal plans']] as ['forYou' | 'recipes' | 'frameworks' | 'collections' | 'fundamentals' | 'plans', string][];

const DISHES: [string, RegExp][] = [
  ['Pasta', /pasta|spaghetti|penne|lasagn|linguine|fettuccine|carbonara|macaroni|rigatoni/i], ['Curry', /curry|korma|masala|vindaloo|tikka/i], ['Soup', /soup|broth|chowder|pho\b|ramen/i],
  ['Rice', /\brice|risotto|paella|biryani|pilaf|jollof/i], ['Noodles', /noodle|ramen|pad thai|pad see|laksa|chow mein/i], ['Stew', /stew|bourguignon|goulash|tagine|casserole/i],
  ['Salad', /salad|slaw/i], ['Burgers', /burger/i], ['Tacos and wraps', /taco|burrito|fajita|quesadilla|enchilada|wrap/i], ['Pie', /\bpie|quiche|tart\b/i],
  ['Pancakes', /pancake|crepe|waffle/i], ['Dumplings', /dumpling|gyoza|pierogi|mantu|momo/i], ['Cake', /cake\b|brownie|muffin/i],
];

/** Longer recipes first, so toast doesn't sit above dinner. */
const fullest = (list: Match[]) => [...list].sort((a, b) => b.recipe.ingredients.length - a.recipe.ingredients.length);

function EmptyKitchen() {
  const { open } = useNav();
  const points: [Icon, string][] = [['checkmark', 'What you can make now'], ['add', 'One ingredient away'], ['leaf-outline', 'Start from an ingredient'], ['lock-open-outline', 'What unlocks more recipes']];
  return (
    <View style={e.white}>
      <View style={e.badge}><Ionicons name="basket-outline" size={24} color="#FFFFFF" /></View>
      <Text style={[s.h2, { fontSize: 26, lineHeight: 31, color: color.black }]}>Your kitchen is empty</Text>
      <Text style={[s.note, { fontSize: 17, color: '#5C5C5C' }]}>Add what you have, and For you shows:</Text>
      <View style={{ gap: 12, marginVertical: 12 }}>
        {points.map(([icon, text]) => (
          <View key={text} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={e.point}><Ionicons name={icon} size={19} color={color.black} /></View>
            <Text style={[s.body, { fontWeight: '600', color: color.black }]}>{text}</Text>
          </View>
        ))}
      </View>
      <Pressable onPress={() => open({ name: 'kitchen' })} accessibilityRole="button" style={({ pressed }) => [s.button, { backgroundColor: color.black }, pressed && s.pressed]}>
        <Text style={[s.buttonText, { color: color.text }]}>Set up your kitchen</Text>
      </Pressable>
    </View>
  );
}

function ForYou() {
  const { matches, ingredients, placeOf, kitchenReady, myList, addToList } = useStore();
  const { open } = useNav();
  const ready = useMemo(() => fullest(matches.filter((m) => !m.missing.length && m.recipe.ingredients.length > 1)), [matches]);
  const near = useMemo(() => fullest(matches.filter((m) => m.missing.length === 1)), [matches]);
  const keys = useMemo(() => unlockers(matches), [matches]);
  const starters = useMemo(() => ingredients.filter((i) => placeOf(i) !== 'spices').map((item) => {
    const family = familyOf(item);
    return { item, family, count: matches.filter((m) => m.recipe.ingredients.some((x) => x.family === family)).length };
  }).filter((x) => x.count).sort((a, b) => b.count - a.count), [ingredients, matches]);
  const dishes = useMemo(() => DISHES.map(([title, re]) => {
    const found = matches.filter((m) => re.test(m.recipe.title));
    return { title, re, count: found.length, cover: found.find((m) => m.recipe.image)?.recipe };
  }).filter((d) => d.count && d.cover), [matches]);
  // A different lesson each day.
  const lesson = LESSONS[Number(dayKey(new Date()).replace(/-/g, '')) % LESSONS.length];

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: BAR_SPACE }}>
      <Heading title="Your kitchen" action="Edit" onAction={() => open({ name: 'kitchen' })} />
      <View style={e.places}>
        {PLACES.map(({ id: p }) => (
          <Pressable key={p} onPress={() => open({ name: 'kitchen', place: p })} accessibilityRole="button" style={({ pressed }) => [e.place, { backgroundColor: placeTint[p].bg }, pressed && s.pressed]}>
            <Text style={[e.placeText, { flex: 1, color: placeTint[p].ink }]}>{placeName[p]}</Text>
            <Text style={[e.placeText, { color: placeTint[p].ink }]}>{ingredients.filter((i) => placeOf(i) === p).length}</Text>
          </Pressable>
        ))}
      </View>

      {!kitchenReady ? <EmptyKitchen /> : (
        <>
          <Heading title="What you can make now" action={ready.length > 6 ? 'See all' : undefined} onAction={() => open({ name: 'list', title: 'Ready to make', pick: (all) => fullest(all.filter((m) => !m.missing.length)) })} />
          {ready.length ? <Rail matches={ready.slice(0, 10)} /> : <Text style={[s.note, { paddingHorizontal: 20 }]}>Nothing yet. A few more basics, like oil, garlic and onions, will open this up.</Text>}

          {near.length ? (
            <>
              <Heading title="One ingredient away" action={near.length > 6 ? 'See all' : undefined} onAction={() => open({ name: 'list', title: 'One ingredient away', pick: (all) => fullest(all.filter((m) => m.missing.length === 1)) })} />
              <Rail matches={near.slice(0, 10)} />
            </>
          ) : null}

          {starters.length ? (
            <>
              <Heading title="Start from an ingredient" />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
                {starters.map(({ item, family }) => (
                  <Chip key={item} label={item} bg={placeTint[placeOf(item)].dark} ink={placeTint[placeOf(item)].light} onPress={() => open({ name: 'list', title: `With ${item}`, pick: (all) => all.filter((m) => m.recipe.ingredients.some((x) => x.family === family)).sort((a, b) => a.missing.length - b.missing.length) })} />
                ))}
              </ScrollView>
            </>
          ) : null}

          {keys.length ? (
            <>
              <Heading title="What unlocks more recipes" note="Buy one of these and you can make more right away." />
              <View style={e.panel}>
                {keys.map(({ item, family, count }, n) => {
                  const on = myList.some((i) => !i.done && i.text === item);
                  return (
                    <View key={item} style={[e.unlock, n > 0 && e.divide]}>
                      <Pressable style={{ flex: 1, paddingVertical: 10 }} accessibilityRole="button" onPress={() => open({ name: 'list', title: `Unlocked by ${item}`, pick: (all) => all.filter((m) => m.missing.length === 1 && m.recipe.ingredients.some((i) => i.family === family && i.item === m.missing[0])) })}>
                        <Text style={s.body}>{item}</Text>
                        <Text style={s.note}>{plural(count, 'more recipe')}</Text>
                      </Pressable>
                      <RoundButton icon={on ? 'checkmark' : 'add'} label={on ? `${item} is on your list` : `Add ${item} to your grocery list`} onPress={() => addToList(item)} />
                    </View>
                  );
                })}
              </View>
            </>
          ) : null}
        </>
      )}

      <Heading title="Cook by dish" />
      <View style={e.dishes}>
        {dishes.map(({ title, re, count, cover }) => (
          <Pressable key={title} onPress={() => open({ name: 'list', title, pick: (all) => all.filter((m) => re.test(m.recipe.title)) })} accessibilityRole="button" accessibilityLabel={`${title}, ${plural(count, 'recipe')}`} style={({ pressed }) => [e.dish, pressed && s.pressed]}>
            <View style={e.dishPhoto}><Picture recipe={cover!} small /></View>
            <Text style={e.dishText}>{title}</Text>
          </Pressable>
        ))}
      </View>

      <Heading title="Lesson of the day" />
      <Pressable onPress={() => open({ name: 'lesson', id: lesson.id })} accessibilityRole="button" style={({ pressed }) => [e.lesson, pressed && s.pressed]}>
        <View style={e.lessonArt}><Drawing id={lesson.id} /></View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={s.cardTitle}>{lesson.title}</Text>
          <Text style={s.note} numberOfLines={3}>{lesson.remember}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={color.soft} />
      </Pressable>

      <Heading title="Cook without a recipe" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>
        {FRAMEWORKS.slice(0, 6).map((f) => <FrameworkCard key={f.id} framework={f} width={168} />)}
      </ScrollView>
    </ScrollView>
  );
}

function StatusLine() {
  const { status, refresh, matches } = useStore();
  if (status === 'ready') return null;
  const text = {
    loading: matches.length > 100 ? 'Checking for new recipes' : 'Loading recipes',
    partial: 'Some recipes could not load.',
    offline: 'You seem to be offline, so only a few recipes are showing.',
    preview: 'This is a preview with a sample of 48 online recipes. The website has all of them.',
  }[status];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 }}>
      {status === 'loading' ? <ActivityIndicator size="small" color={color.soft} /> : null}
      <Text style={[s.note, { flex: 1 }]}>{text}</Text>
      {status === 'partial' || status === 'offline' ? <Pressable onPress={refresh} hitSlop={10} accessibilityRole="button"><Text style={[s.action, { color: color.text }]}>Try again</Text></Pressable> : null}
    </View>
  );
}

function RecipesTab({ query, setQuery, input }: { query: string; setQuery: (q: string) => void; input: React.RefObject<TextInputInstance | null> }) {
  const { matches, have, filters, setFilters, tools, search } = useStore();
  const { open } = useNav();
  const [searching, setSearching] = useState(false);
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const { recipe: r } of matches) if (r.source === 'themealdb') counts.set(r.category, (counts.get(r.category) ?? 0) + 1);
    return ['All', ...[...counts].sort((a, b) => b[1] - a[1]).map(([c]) => c)];
  }, [matches]);
  const shown = useMemo(() => {
    // Until some tools are ticked, "only my tools" would hide everything.
    const usable = tools.length ? filters : { ...filters, toolsOnly: false };
    const kept = applyFilters(matches, have, usable);
    return query.trim() ? kept.filter((m) => matchesText(m.recipe, query)) : kept;
  }, [matches, have, filters, tools, query]);
  const count = filterCount(filters);

  const searchWeb = async () => {
    if (query.trim().length < 3) return;
    setSearching(true);
    await search(query.trim()).catch(() => {});
    setSearching(false);
  };

  return (
    <FlatList
      data={shown}
      numColumns={2}
      keyExtractor={(m) => m.recipe.id}
      columnWrapperStyle={s.grid}
      contentContainerStyle={{ gap: 24, paddingBottom: BAR_SPACE }}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      initialNumToRender={8}
      renderItem={({ item }) => <RecipeCard match={item} />}
      ListHeaderComponent={
        <View style={{ gap: 14, paddingTop: 16 }}>
          <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20 }}>
            <View style={{ flex: 1 }}>
              <SearchBox ref={input} placeholder="Search recipes" value={query} onChangeText={setQuery} onClear={() => setQuery('')} onSubmitEditing={searchWeb} />
            </View>
            <Pressable onPress={() => open({ name: 'filters' })} accessibilityRole="button" accessibilityLabel={count ? `Filters, ${count} on` : 'Filters'} style={({ pressed }) => [e.filter, count > 0 && { backgroundColor: color.text }, pressed && s.pressed]}>
              <Ionicons name="options-outline" size={20} color={count ? color.black : color.text} />
              <Text style={{ fontSize: 16, fontWeight: '600', color: count ? color.black : color.text }}>{count ? `Filters ${count}` : 'Filters'}</Text>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
            {categories.map((c) => {
              const on = filters.category === c;
              return <Chip key={c} label={c} on={on} bg={on ? color.text : color.raised} ink={on ? color.black : color.text} onPress={() => setFilters({ ...filters, category: c })} />;
            })}
          </ScrollView>
          <View style={{ paddingHorizontal: 20 }}>
            <Text style={s.note}>{searching ? 'Searching online' : plural(shown.length, 'recipe')}</Text>
            <StatusLine />
          </View>
        </View>
      }
      ListEmptyComponent={
        <Empty title="No recipes fit" text={count ? 'Try loosening the filters.' : 'Try another word, or press search to look online.'}>
          {count ? <Button quiet label="Change filters" onPress={() => open({ name: 'filters' })} /> : null}
        </Empty>
      }
    />
  );
}

function Cover({ matches, title, note, onPress }: { matches: Match[]; title: string; note: string; onPress: () => void }) {
  const covers = matches.filter((m) => m.recipe.image).slice(0, 3);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [{ gap: 3 }, pressed && s.pressed]}>
      <View style={e.cover}>
        <View style={{ flex: 2 }}>{covers[0] ? <Picture recipe={covers[0].recipe} /> : null}</View>
        <View style={{ flex: 1, gap: 3 }}>{covers.slice(1).map((m) => <View key={m.recipe.id} style={{ flex: 1 }}><Picture recipe={m.recipe} small /></View>)}</View>
      </View>
      <Text style={[s.cardTitle, { fontSize: 21, lineHeight: 26 }]}>{title}</Text>
      <Text style={s.note}>{note}</Text>
    </Pressable>
  );
}

function Collections() {
  const { matches } = useStore();
  const { open } = useNav();
  const list = useMemo(() => {
    const used = new Set<string>();
    return COLLECTIONS.map((c) => {
      const found = matches.filter(c.test);
      // Collections overlap, so start each cover with photos not used yet.
      const covers = [...found.filter((m) => !used.has(m.recipe.id)), ...found];
      covers.slice(0, 3).forEach((m) => used.add(m.recipe.id));
      return { ...c, found, covers };
    }).filter((c) => c.found.length > 1);
  }, [matches]);
  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: BAR_SPACE, gap: 28 }}>
      {list.map((c) => <Cover key={c.id} matches={c.covers} title={c.title} note={plural(c.found.length, 'recipe')} onPress={() => open({ name: 'list', title: c.title, pick: (all) => all.filter(c.test) })} />)}
    </ScrollView>
  );
}

function Plans() {
  const { matches } = useStore();
  const { open } = useNav();
  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: BAR_SPACE, gap: 28 }}>
      <Text style={s.note}>Ready-made weeks of dinners. Open one to see it, then add it to your planner.</Text>
      {MEAL_PLANS.map((p) => {
        const week = pickWeek(p, matches);
        return week.length ? <Cover key={p.id} matches={week} title={p.title} note={p.about} onPress={() => open({ name: 'mealPlan', id: p.id })} /> : null;
      })}
    </ScrollView>
  );
}

export function Explore() {
  const { open } = useNav();
  const [tab, setTab] = useState(TABS[0][0]);
  const [query, setQuery] = useState('');
  const input = useRef<TextInputInstance>(null);
  return (
    <View style={{ flex: 1 }}>
      <View style={e.top}>
        <RoundButton icon="search" label="Search recipes" onPress={() => { setTab('recipes'); setTimeout(() => input.current?.focus(), 60); }} />
        <Pressable onPress={() => open({ name: 'kitchen' })} accessibilityRole="button" accessibilityLabel="Your kitchen" style={({ pressed }) => [s.round, pressed && s.pressed]}>
          <View style={e.fridge}><View style={e.fridgeLine} /></View>
        </Pressable>
      </View>
      <Tabs options={TABS} value={tab} onChange={setTab} />
      {tab === 'forYou' ? <ForYou /> : tab === 'recipes' ? <RecipesTab query={query} setQuery={setQuery} input={input} /> : tab === 'frameworks' ? <Frameworks /> : tab === 'collections' ? <Collections /> : tab === 'fundamentals' ? <Fundamentals /> : <Plans />}
    </View>
  );
}

const e = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8 },
  fridge: { width: 15, height: 23, borderRadius: 4, borderWidth: 2, borderColor: color.text },
  fridgeLine: { height: 7, borderBottomWidth: 2, borderColor: color.text },
  places: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 20 },
  place: { flexGrow: 1, flexBasis: '45%', flexDirection: 'row', alignItems: 'center', minHeight: 54, borderRadius: 27, paddingHorizontal: 20 },
  placeText: { fontSize: 19, fontWeight: '600' },
  white: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 22, marginHorizontal: 20, marginTop: 18, gap: 4 },
  badge: { width: 46, height: 46, borderRadius: 13, backgroundColor: '#8FC94E', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  point: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#E4E4E2', alignItems: 'center', justifyContent: 'center' },
  panel: { backgroundColor: color.card, borderRadius: 20, marginHorizontal: 20, paddingHorizontal: 18 },
  unlock: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  divide: { borderTopWidth: 1, borderColor: color.line },
  dishes: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, rowGap: 18 },
  dish: { width: '33.333%', paddingHorizontal: 6, gap: 8 },
  dishPhoto: { width: '100%', aspectRatio: 1, borderRadius: 18, overflow: 'hidden', backgroundColor: color.card },
  dishText: { fontFamily: display, fontSize: 16, lineHeight: 20, textAlign: 'center', color: color.text },
  lesson: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: color.card, borderRadius: 20, padding: 14, marginHorizontal: 20 },
  lessonArt: { width: 84, height: 84, borderRadius: 14, padding: 11, backgroundColor: color.tile },
  filter: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 48, borderRadius: 24, paddingHorizontal: 16, backgroundColor: color.raised },
  cover: { flexDirection: 'row', gap: 3, height: 210, borderRadius: 22, overflow: 'hidden', backgroundColor: color.card, marginBottom: 8 },
});
