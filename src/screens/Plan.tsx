import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { addDays, dayKey, dayName, shortDate, weekFrom } from '../lib/dates.ts';
import { closestMeals } from '../lib/match.ts';
import { useStore } from '../store.tsx';
import type { Macros } from '../types.ts';
import { Button, Header, MacroLine, Picture, s, SearchBox } from '../ui/parts.tsx';
import { useSheetTop } from '../ui/sheet.ts';
import { color } from '../ui/theme.ts';

/** Choose a recipe for a day: saved ones first, then the closest to what is in the kitchen. */
function Picker({ day, today, close }: { day: string; today: string; close: () => void }) {
  const { matches, favorites, have, planMeal } = useStore();
  const sheetTop = useSheetTop();
  const [query, setQuery] = useState('');
  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const saved = matches.filter((m) => favorites.includes(m.recipe.id));
    const near = closestMeals(matches, have, { toolsOnly: false, useGoals: false });
    const ordered = [...new Map([...saved, ...near, ...matches].map((m) => [m.recipe.id, m])).values()];
    return ordered.filter(({ recipe: r }) => {
      const text = `${r.title} ${r.ingredients.map((i) => i.name).join(' ')}`.toLowerCase();
      return words.every((w) => text.includes(w));
    });
  }, [matches, favorites, have, query]);

  return (
    <View style={{ flex: 1, backgroundColor: color.white }}>
      <View style={[p.pickerTop, { paddingTop: 16 + sheetTop }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={[s.h2, { flex: 1, color: color.white }]} accessibilityRole="header">Add a meal for {dayName(day, today).replace(/^To/, 'to')}</Text>
          <Pressable onPress={close} style={p.close} accessibilityRole="button" accessibilityLabel="Close">
            <Ionicons name="close" size={24} color={color.ink} />
          </Pressable>
        </View>
        <SearchBox placeholder="Search recipes" value={query} onChangeText={setQuery} onClear={() => setQuery('')} />
      </View>
      <FlatList
        data={shown}
        keyExtractor={(m) => m.recipe.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingBottom: 40 }}
        renderItem={({ item }) => (
          <Pressable style={p.meal} accessibilityRole="button" onPress={() => { planMeal(day, item.recipe.id); close(); }}>
            <View style={p.thumb}><Picture recipe={item.recipe} small /></View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={s.body} numberOfLines={2}>{item.recipe.title}</Text>
              {item.macros ? <Text style={s.note}>{item.macros.kcal} calories, {item.macros.protein}g protein</Text> : null}
            </View>
            {favorites.includes(item.recipe.id) ? <Ionicons name="heart" size={18} color={color.ink} accessibilityLabel="Saved" /> : null}
          </Pressable>
        )}
        ListEmptyComponent={<Text style={[s.body, { padding: 20 }]}>No recipes match. Try another word.</Text>}
      />
    </View>
  );
}

export function Plan({ open, goToGroceries }: { open: (id: string) => void; goToGroceries: () => void }) {
  const { matches, plan, unplanMeal, shopFor } = useStore();
  const today = dayKey(new Date());
  const [offset, setOffset] = useState(0);
  const [adding, setAdding] = useState<string | null>(null);
  const week = weekFrom(addDays(today, offset * 7));
  const byId = useMemo(() => new Map(matches.map((m) => [m.recipe.id, m])), [matches]);
  const inWeek = plan.filter((m) => week.includes(m.day));

  const shop = () => {
    shopFor(inWeek.map((m) => byId.get(m.recipeId)?.recipe).filter((r) => r !== undefined));
    goToGroceries();
  };

  return (
    <View style={{ flex: 1 }}>
      <Header title="Meal plan">
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Pressable onPress={() => setOffset(offset - 1)} style={p.arrow} accessibilityRole="button" accessibilityLabel="Previous week">
            <Ionicons name="chevron-back" size={22} color={color.white} />
          </Pressable>
          <Text style={p.range}>{shortDate(week[0])} to {shortDate(week[6])}</Text>
          <Pressable onPress={() => setOffset(offset + 1)} style={p.arrow} accessibilityRole="button" accessibilityLabel="Next week">
            <Ionicons name="chevron-forward" size={22} color={color.white} />
          </Pressable>
        </View>
      </Header>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {inWeek.length ? (
          <View style={{ padding: 20 }}><Button label="Make grocery list for this week" icon="cart-outline" onPress={shop} /></View>
        ) : null}
        {week.map((day) => {
          const meals = plan.filter((m) => m.day === day);
          const known = meals.map((m) => byId.get(m.recipeId)?.macros).filter((m) => m !== undefined);
          const total = known.reduce<Macros>(
            (t, m) => ({ kcal: t.kcal + m.kcal, protein: t.protein + m.protein, carbs: t.carbs + m.carbs, fat: t.fat + m.fat }),
            { kcal: 0, protein: 0, carbs: 0, fat: 0 },
          );
          return (
            <View key={day}>
              <View style={p.day}>
                <Text style={[s.h2, { fontSize: 19 }]} accessibilityRole="header">{dayName(day, today)}</Text>
                <Text style={[s.note, { flex: 1 }]}>{shortDate(day)}</Text>
                <Pressable onPress={() => setAdding(day)} style={p.add} accessibilityRole="button" accessibilityLabel={`Add a meal for ${dayName(day, today)}`}>
                  <Ionicons name="add" size={24} color={color.ink} />
                </Pressable>
              </View>
              {meals.map((m) => {
                const match = byId.get(m.recipeId);
                return (
                  <View key={m.id} style={p.meal}>
                    <Pressable style={p.mealMain} disabled={!match} onPress={() => open(m.recipeId)} accessibilityRole="button">
                      <View style={p.thumb}>{match ? <Picture recipe={match.recipe} small /> : null}</View>
                      <Text style={[s.body, { flex: 1 }]} numberOfLines={2}>{match?.recipe.title ?? 'This recipe is not loaded yet'}</Text>
                    </Pressable>
                    <Pressable onPress={() => unplanMeal(m.id)} style={p.add} accessibilityRole="button" accessibilityLabel={`Remove ${match?.recipe.title ?? 'meal'}`}>
                      <Ionicons name="close" size={20} color={color.soft} />
                    </Pressable>
                  </View>
                );
              })}
              {known.length ? (
                <View style={{ paddingHorizontal: 20, paddingVertical: 14, gap: 10 }}>
                  <Text style={s.note}>Total for the day, one serving of each</Text>
                  <MacroLine macros={total} />
                </View>
              ) : null}
            </View>
          );
        })}
      </ScrollView>
      <Modal visible={!!adding} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setAdding(null)}>
        {adding ? <Picker day={adding} today={today} close={() => setAdding(null)} /> : null}
      </Modal>
    </View>
  );
}

const p = StyleSheet.create({
  arrow: { width: 48, height: 44, borderRadius: 12, backgroundColor: color.charcoal, alignItems: 'center', justifyContent: 'center' },
  range: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '600', color: color.white },
  day: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: color.mist, paddingLeft: 20, paddingRight: 8, minHeight: 50, borderBottomWidth: 1, borderColor: color.line },
  add: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  meal: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 20, paddingRight: 8, minHeight: 76, borderBottomWidth: 1, borderColor: color.line },
  mealMain: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 14 },
  thumb: { width: 56, height: 56, borderRadius: 12, overflow: 'hidden', backgroundColor: color.mist },
  pickerTop: { backgroundColor: color.ink, padding: 20, paddingTop: 16, gap: 14 },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.white, alignItems: 'center', justifyContent: 'center' },
});
