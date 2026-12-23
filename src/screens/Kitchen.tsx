import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { PANTRY_GROUPS } from '../data/foods.ts';
import { TOOLS } from '../data/tools.ts';
import { pantryName } from '../lib/nutrition.ts';
import { useStore } from '../store.tsx';
import { cap, CheckRow, Header, s, SearchBox, Segments } from '../ui/parts.tsx';
import { color } from '../ui/theme.ts';

const LISTED = new Set(PANTRY_GROUPS.flatMap((g) => g.items));

const TOOL_GROUPS = [
  { title: 'Appliances', items: ['Stovetop', 'Oven', 'Microwave', 'Grill or broiler', 'Air fryer', 'Slow cooker', 'Pressure cooker', 'Blender or food processor', 'Electric mixer'] },
  { title: 'Pots and pans', items: ['Frying pan', 'Saucepan', 'Large pot', 'Wok', 'Steamer'] },
  { title: 'Baking', items: ['Baking tray', 'Baking dish', 'Cake tin', 'Muffin tin', 'Wire rack', 'Rolling pin'] },
];
const grouped = new Set(TOOL_GROUPS.flatMap((g) => g.items));
TOOL_GROUPS.push({ title: 'Hand tools', items: TOOLS.map((t) => t.name).filter((n) => !grouped.has(n)) });

type Tab = 'ingredients' | 'tools';

export function Kitchen() {
  const { ingredients, tools, have, haveTools, toggleIngredient, toggleTool } = useStore();
  const [tab, setTab] = useState<Tab>('ingredients');
  const [query, setQuery] = useState('');

  const isFood = tab === 'ingredients';
  const owned = isFood ? have : haveTools;
  const toggle = isFood ? toggleIngredient : toggleTool;

  const q = query.trim().toLowerCase();
  // "Chicken thighs" and "spaghetti" lead to the item that covers them.
  const known = isFood && q ? pantryName(q) : '';
  const extras = ingredients.filter((i) => !LISTED.has(i));
  const all = isFood ? [...(extras.length ? [{ title: 'Added by you', items: extras }] : []), ...PANTRY_GROUPS] : TOOL_GROUPS;
  const sections = all
    .map((g) => ({
      title: g.title,
      count: g.items.filter((i) => owned.has(i)).length,
      total: g.items.length,
      data: g.items.filter((i) => !q || i.toLowerCase().includes(q) || i === known),
    }))
    .filter((g) => g.data.length);
  const canAdd = known && !LISTED.has(known) && known !== 'water' && !have.has(known);

  return (
    <View style={{ flex: 1 }}>
      <Header title="My kitchen">
        <Segments<Tab>
          dark
          value={tab}
          onChange={(t) => { setTab(t); setQuery(''); }}
          options={[['ingredients', `Ingredients (${ingredients.length})`], ['tools', `Tools (${tools.length})`]]}
        />
        <SearchBox placeholder={isFood ? 'Find or add an ingredient' : 'Find a tool'} value={query} onChangeText={setQuery} onClear={() => setQuery('')} />
      </Header>
      <SectionList
        key={tab}
        sections={sections}
        keyExtractor={(i) => i}
        extraData={owned}
        stickySectionHeadersEnabled
        initialNumToRender={20}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingBottom: 40 }}
        renderSectionHeader={({ section }) => (
          <View style={k.section}>
            <Text style={[s.h2, { flex: 1, fontSize: 19 }]} accessibilityRole="header">{section.title}</Text>
            <Text style={s.note}>{section.count} of {section.total}</Text>
          </View>
        )}
        renderItem={({ item }) => <CheckRow label={cap(item)} on={owned.has(item)} onPress={() => toggle(item)} />}
        ListHeaderComponent={
          canAdd ? (
            <Pressable style={s.row} accessibilityRole="button" onPress={() => { toggleIngredient(known); setQuery(''); }}>
              <Text style={[s.rowText, { fontWeight: '700' }]}>Add "{known}"</Text>
              <Ionicons name="add-circle" size={28} color={color.leaf} />
            </Pressable>
          ) : !isFood && !q ? (
            <Text style={[s.note, { paddingHorizontal: 20, paddingVertical: 14 }]}>A similar tool counts too, such as a frying pan in place of a wok.</Text>
          ) : undefined
        }
        ListEmptyComponent={canAdd ? undefined : <Text style={[s.body, { padding: 20 }]}>Nothing matches. Try another word.</Text>}
      />
    </View>
  );
}

const k = StyleSheet.create({
  section: { flexDirection: 'row', alignItems: 'center', backgroundColor: color.mist, paddingHorizontal: 20, minHeight: 46 },
});
