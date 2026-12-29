import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { addDays, dayKey, dayName, shortDate, weekFrom } from '../lib/dates.ts';
import { closestMeals, matchesText } from '../lib/match.ts';
import { MEAL_PLANS, pickWeek } from '../lib/plans.ts';
import { useNav } from '../nav.tsx';
import { useStore } from '../store.tsx';
import type { Macros } from '../types.ts';
import { BAR_SPACE, Button, Empty, MacroLine, RecipeRow, RoundButton, s, SearchBox, TopBar } from '../ui/parts.tsx';
import { color, display } from '../ui/theme.ts';

const sum = (list: (Macros | undefined)[]) =>
  list.filter((m) => m !== undefined).reduce<Macros>((t, m) => ({ kcal: t.kcal + m.kcal, protein: t.protein + m.protein, carbs: t.carbs + m.carbs, fat: t.fat + m.fat }), { kcal: 0, protein: 0, carbs: 0, fat: 0 });

export function Planner() {
  const { byId, plan, unplanMeal, shopFor } = useStore();
  const { open, goTo } = useNav();
  const today = dayKey(new Date());
  const [offset, setOffset] = useState(0);
  const week = weekFrom(addDays(today, offset * 7));
  const inWeek = plan.filter((m) => week.includes(m.day));

  const shop = () => {
    shopFor(inWeek.map((m) => byId.get(m.recipeId)?.recipe).filter((r) => r !== undefined));
    goTo('grocery');
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={p.top}>
        <RoundButton icon="chevron-back" label="Previous week" onPress={() => setOffset(offset - 1)} />
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={p.title} accessibilityRole="header">Planner</Text>
          <Text style={s.note}>{shortDate(week[0])} to {shortDate(week[6])}</Text>
        </View>
        <RoundButton icon="chevron-forward" label="Next week" onPress={() => setOffset(offset + 1)} />
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: BAR_SPACE, gap: 12, paddingTop: 8 }}>
        {inWeek.length ? <View style={{ paddingHorizontal: 20 }}><Button label="Make a grocery list for this week" icon="basket-outline" onPress={shop} /></View> : null}
        {week.map((day) => {
          const meals = plan.filter((m) => m.day === day);
          const total = sum(meals.map((m) => byId.get(m.recipeId)?.macros));
          return (
            <View key={day} style={p.day}>
              <View style={p.dayTop}>
                <Text style={p.dayName} accessibilityRole="header">{dayName(day, today)}</Text>
                <Text style={[s.note, { flex: 1 }]}>{shortDate(day)}</Text>
                <RoundButton icon="add" label={`Add a meal for ${dayName(day, today)}`} onPress={() => open({ name: 'pickMeal', day })} />
              </View>
              {meals.map((m) => {
                const match = byId.get(m.recipeId);
                const remove = <Pressable onPress={() => unplanMeal(m.id)} style={p.remove} accessibilityRole="button" accessibilityLabel={`Remove ${match?.recipe.title ?? 'meal'}`}><Ionicons name="close" size={20} color={color.soft} /></Pressable>;
                return match
                  ? <View key={m.id} style={{ marginHorizontal: -20 }}><RecipeRow match={match} right={remove} /></View>
                  : <View key={m.id} style={{ flexDirection: 'row', alignItems: 'center' }}><Text style={[s.note, { flex: 1 }]}>This recipe hasn’t loaded yet</Text>{remove}</View>;
              })}
              {total.kcal ? <Text style={[s.note, { paddingBottom: 12, paddingTop: 4 }]}>One serving of each: {total.kcal} calories, {total.protein}g protein, {total.carbs}g carbs, {total.fat}g fat</Text> : null}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

/** Choose a recipe for a day: favorites first, then the closest to what is in the kitchen. */
export function PickMeal({ day }: { day: string }) {
  const { matches, favorites, have, planMeals } = useStore();
  const { back } = useNav();
  const [query, setQuery] = useState('');
  const ordered = useMemo(() => {
    const saved = matches.filter((m) => favorites.includes(m.recipe.id));
    return [...new Map([...saved, ...closestMeals(matches, have), ...matches].map((m) => [m.recipe.id, m])).values()];
  }, [matches, favorites, have]);
  const shown = useMemo(() => ordered.filter((m) => matchesText(m.recipe, query)), [ordered, query]);
  return (
    <View style={{ flex: 1 }}>
      <TopBar title={`Add a meal, ${dayName(day, dayKey(new Date())).replace(/^To/, 'to')}`} />
      <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}><SearchBox placeholder="Search recipes" value={query} onChangeText={setQuery} onClear={() => setQuery('')} /></View>
      <FlatList
        data={shown}
        keyExtractor={(m) => m.recipe.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingBottom: 40 }}
        renderItem={({ item }) => (
          <RecipeRow match={item} onPress={() => { planMeals([{ day, recipeId: item.recipe.id }]); back(); }} right={favorites.includes(item.recipe.id) ? <Ionicons name="heart" size={18} color={color.text} accessibilityLabel="Favorite" /> : null} />
        )}
        ListEmptyComponent={<Empty title="No recipes match" text="Try another word." />}
      />
    </View>
  );
}

export function MealPlanScreen({ id }: { id: string }) {
  const { matches, planMeals } = useStore();
  const { goTo } = useNav();
  const plan = MEAL_PLANS.find((x) => x.id === id)!;
  // Chosen once, so the list doesn't change while you look at it.
  const [week] = useState(() => pickWeek(plan, matches));
  const days = weekFrom(dayKey(new Date()));
  const total = sum(week.map((m) => m.macros));
  const average = { kcal: Math.round(total.kcal / week.length), protein: Math.round(total.protein / week.length), carbs: Math.round(total.carbs / week.length), fat: Math.round(total.fat / week.length) };
  return (
    <View style={{ flex: 1 }}>
      <TopBar title="Meal plan" />
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <View style={{ paddingHorizontal: 20, gap: 8, paddingBottom: 18 }}>
          <Text style={s.h1}>{plan.title}</Text>
          <Text style={s.body}>{plan.about}</Text>
          <Text style={[s.note, { marginTop: 10 }]}>Average dinner, one serving</Text>
          <MacroLine macros={average} />
        </View>
        {week.map((m, n) => (
          <View key={m.recipe.id}>
            <Text style={[s.note, { paddingHorizontal: 20, paddingTop: 12, fontWeight: '600' }]}>{dayName(days[n], days[0])}</Text>
            <RecipeRow match={m} />
          </View>
        ))}
      </ScrollView>
      <View style={s.foot}><Button label="Add to my planner" icon="calendar-outline" onPress={() => { planMeals(week.map((m, n) => ({ day: days[n], recipeId: m.recipe.id }))); goTo('planner'); }} /></View>
    </View>
  );
}

const p = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10 },
  title: { fontFamily: display, fontSize: 21, lineHeight: 25, color: color.text },
  day: { backgroundColor: color.card, borderRadius: 22, marginHorizontal: 16, paddingHorizontal: 18, paddingVertical: 8 },
  dayTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dayName: { fontFamily: display, fontSize: 19, lineHeight: 24, color: color.text },
  remove: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
