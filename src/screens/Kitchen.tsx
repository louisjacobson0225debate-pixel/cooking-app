import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CATALOG, ITEMS, normal, PLACES, type Place } from '../data/foods.ts';
import { TOOLS } from '../data/tools.ts';
import { findFood } from '../lib/nutrition.ts';
import { useNav } from '../nav.tsx';
import { useStore } from '../store.tsx';
import { cap, Chip, s, SearchBox, Segments } from '../ui/parts.tsx';
import { color, placeTint } from '../ui/theme.ts';

export const placeName = { fridge: 'Fridge', freezer: 'Freezer', pantry: 'Pantry', spices: 'Spices', tools: 'Tools' } as const;
const inYour = { fridge: 'your fridge', freezer: 'your freezer', pantry: 'your pantry', spices: 'your spices' } as const;

/** Items whose name, or any other name for them, has a word starting with what was typed. */
export function searchFoods(query: string): string[] {
  const q = normal(query);
  if (!q) return [];
  const exact = findFood(query);
  const hits = [...ITEMS.values()].filter((f) => !f.general && ` ${normal(f.item)} ${f.item} ${f.family}`.toLowerCase().includes(` ${q}`)).map((f) => f.item);
  return [...new Set([...(exact && !exact.general ? [exact.item] : []), ...hits.sort((a, b) => a.length - b.length)])].slice(0, 30);
}

export function Kitchen({ start = 'fridge' }: { start?: Place | 'tools' }) {
  const { ingredients, placeOf, addIngredient, removeIngredient, tools, toggleTool } = useStore();
  const { back } = useNav();
  const [place, setPlace] = useState<Place | 'tools'>(start);
  const [query, setQuery] = useState('');
  const tint = placeTint[place];
  const owned = ingredients.filter((i) => placeOf(i) === place);
  const found = useMemo(() => searchFoods(query), [query]);
  const typed = query.trim().toLowerCase();

  const add = (item: string) => { addIngredient(item, place as Place); setQuery(''); };

  return (
    <View style={{ flex: 1 }}>
      <View style={k.top}>
        <Text style={k.title} accessibilityRole="header">Your kitchen</Text>
        <Pressable onPress={back} style={k.done} accessibilityRole="button"><Text style={[s.body, { fontWeight: '600' }]}>Done</Text></Pressable>
      </View>
      <View style={{ paddingHorizontal: 16 }}>
        <Segments options={[...PLACES.map((x) => x.id), 'tools' as const].map((p) => [p, placeName[p]] as [Place | 'tools', string])} value={place} onChange={(p) => { setPlace(p); setQuery(''); }} />
      </View>

      {place === 'tools' ? (
        <ScrollView contentContainerStyle={k.page}>
          <Text style={s.h2}>Your tools <Text style={k.count}>{tools.length}</Text></Text>
          <Text style={s.note}>Tap what you have.</Text>
          <View style={[s.chips, { marginTop: 14 }]}>
            {TOOLS.map(({ name }) => {
              const on = tools.includes(name);
              return <Chip key={name} label={name} icon={on ? 'checkmark' : undefined} on={on} bg={on ? tint.bg : tint.dark} ink={on ? tint.ink : tint.light} onPress={() => toggleTool(name)} />;
            })}
          </View>
        </ScrollView>
      ) : (
        <>
          <ScrollView key={place} contentContainerStyle={k.page} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
            {typed ? (
              <>
                <Text style={s.h2}>Add to {inYour[place]}</Text>
                <View style={[s.chips, { marginTop: 14 }]}>
                  {found.map((item) => {
                    const on = ingredients.includes(item);
                    return <Chip key={item} label={item} icon={on ? 'checkmark' : 'add'} on={on} say={on ? `${item}, you have it` : `Add ${item}`} bg={on ? tint.bg : tint.dark} ink={on ? tint.ink : tint.light} onPress={() => (on ? removeIngredient(item) : add(item))} />;
                  })}
                  {found.includes(typed) || ingredients.includes(typed) ? null : <Chip label={`Add “${typed}”`} icon="add" onPress={() => add(typed)} />}
                </View>
                {found.length ? null : <Text style={[s.note, { marginTop: 14 }]}>That one isn’t on the list, but you can add it anyway.</Text>}
              </>
            ) : (
              <>
                <Text style={s.h2}>In {inYour[place]} <Text style={k.count}>{owned.length}</Text></Text>
                <Text style={s.note}>{owned.length ? 'Tap one to remove it.' : `Tap items below to add them to ${inYour[place]}.`}</Text>
                {owned.length ? (
                  <View style={[s.chips, { marginTop: 14 }]}>
                    {owned.map((i) => <Chip key={i} label={i} icon="close" say={`Remove ${i}`} bg={tint.bg} ink={tint.ink} onPress={() => removeIngredient(i)} />)}
                  </View>
                ) : null}
                <Text style={[s.h2, { marginTop: 32 }]}>Add to {inYour[place]}</Text>
                {CATALOG[place].map(({ title, items }) => {
                  const left = items.filter((i) => !ingredients.includes(i));
                  return left.length ? (
                    <View key={title}>
                      <Text style={k.group}>{title}</Text>
                      <View style={s.chips}>{left.map((i) => <Chip key={i} label={i} say={`Add ${i}`} bg={tint.dark} ink={tint.light} onPress={() => addIngredient(i, place)} />)}</View>
                    </View>
                  ) : null;
                })}
              </>
            )}
          </ScrollView>
          <View style={s.foot}>
            <SearchBox placeholder="Search ingredients" value={query} onChangeText={setQuery} onClear={() => setQuery('')} onSubmitEditing={() => { if (typed) add(found[0] ?? typed); }} />
          </View>
        </>
      )}
    </View>
  );
}

const k = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 66 },
  title: { ...StyleSheet.flatten(s.h2), fontSize: 21 },
  done: { position: 'absolute', right: 16, minHeight: 46, borderRadius: 23, paddingHorizontal: 20, justifyContent: 'center', backgroundColor: color.raised },
  page: { padding: 20, paddingTop: 26, paddingBottom: 40 },
  count: { color: color.soft, fontSize: 19 },
  group: { fontSize: 16, fontWeight: '600', color: color.soft, marginTop: 20, marginBottom: 10 },
});
