import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { applyFilters, NO_FILTERS, type Filters } from '../lib/match.ts';
import { useNav } from '../nav.tsx';
import { useStore } from '../store.tsx';
import type { Goals } from '../types.ts';
import { Button, plural, s, Segments, Toggle, TopBar } from '../ui/parts.tsx';
import { color } from '../ui/theme.ts';

const GOALS: { key: keyof Goals; label: string; unit: string }[] = [
  { key: 'maxKcal', label: 'Most calories', unit: 'cal' },
  { key: 'minProtein', label: 'Least protein', unit: 'g' },
  { key: 'maxCarbs', label: 'Most carbs', unit: 'g' },
  { key: 'maxFat', label: 'Most fat', unit: 'g' },
];

function Amount({ label, unit, value, onChange }: { label: string; unit?: string; value: string; onChange: (v: string) => void }) {
  return (
    <View style={f.amount}>
      <Text style={s.note}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <TextInput
          style={[s.input, { flex: 1, minWidth: 0 }]}
          value={value}
          onChangeText={(v) => onChange(v.replace(/[^0-9.]/g, ''))}
          keyboardType="numeric"
          keyboardAppearance="dark"
          placeholder="Any"
          placeholderTextColor={color.faint}
          accessibilityLabel={label}
        />
        {unit ? <Text style={s.note}>{unit}</Text> : null}
      </View>
    </View>
  );
}

export function FiltersScreen() {
  const { filters, setFilters, matches, have, tools } = useStore();
  const { back } = useNav();
  const set = (part: Partial<Filters>) => setFilters({ ...filters, ...part });
  const usable = tools.length ? filters : { ...filters, toolsOnly: false };
  const count = useMemo(() => applyFilters(matches, have, usable).length, [matches, have, filters, tools]);

  return (
    <View style={{ flex: 1 }}>
      <TopBar title="Filters" right={<Pressable onPress={() => setFilters({ ...NO_FILTERS, category: filters.category })} style={f.reset} accessibilityRole="button"><Text style={s.action}>Reset</Text></Pressable>} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Text style={s.h2}>Calories and macros</Text>
        <Text style={[s.note, { marginTop: -10 }]}>For one serving.</Text>
        <View style={f.pair}>
          {GOALS.map(({ key, label, unit }) => (
            <Amount key={key} label={label} unit={unit} value={filters.goals[key]} onChange={(v) => set({ goals: { ...filters.goals, [key]: v } })} />
          ))}
        </View>

        <Text style={[s.h2, f.gap]}>Number of ingredients</Text>
        <View style={f.pair}>
          <Amount label="At least" value={filters.from} onChange={(from) => set({ from })} />
          <Amount label="At most" value={filters.to} onChange={(to) => set({ to })} />
        </View>

        <Text style={[s.h2, f.gap]}>Ingredients I need to buy</Text>
        <Segments options={[[0, 'None'], [1, 'Up to 1'], [3, 'Up to 3'], [99, 'Any']]} value={filters.maxMissing} onChange={(maxMissing) => set({ maxMissing })} />

        <View style={[f.line, f.gap]}>
          <View style={{ flex: 1 }}>
            <Text style={s.body}>Only with tools I have</Text>
            {tools.length ? null : <Text style={s.note}>Add your tools in Your kitchen for this to work.</Text>}
          </View>
          <Toggle label="Only with tools I have" value={filters.toolsOnly} onChange={(toolsOnly) => set({ toolsOnly })} />
        </View>

        <Text style={[s.h2, f.gap]}>Show first</Text>
        <Segments options={[['suggested', 'Any'], ['closest', 'Closest'], ['protein', 'Protein'], ['short', 'Fewest']]} value={filters.sort} onChange={(sort) => set({ sort })} />
        <Text style={s.note}>Closest puts recipes that best match your kitchen first. Fewest puts short ingredient lists first.</Text>
      </ScrollView>
      <View style={s.foot}><Button label={count ? `Show ${plural(count, 'recipe')}` : 'No recipes fit'} onPress={back} /></View>
    </View>
  );
}

const f = StyleSheet.create({
  reset: { minWidth: 46, minHeight: 46, justifyContent: 'center' },
  pair: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  amount: { flexGrow: 1, flexBasis: '45%', minWidth: 0, gap: 6 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  gap: { marginTop: 14 },
});
