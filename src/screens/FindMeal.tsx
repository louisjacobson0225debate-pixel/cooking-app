import { useMemo } from 'react';
import { FlatList, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { closestMeals, findMeals, hasGoals, type Closest, type Match, type MatchOptions } from '../lib/match.ts';
import { useStore, type FindBy } from '../store.tsx';
import type { Goals } from '../types.ts';
import { Button, Header, RecipeRow, s, Segments } from '../ui/parts.tsx';
import { color, display } from '../ui/theme.ts';

const FIELDS: [keyof Goals, string, string][] = [
  ['maxKcal', 'Calories, up to', 'kcal'],
  ['minProtein', 'Protein, at least', 'g'],
  ['maxCarbs', 'Carbs, up to', 'g'],
  ['maxFat', 'Fat, up to', 'g'],
];
const MISSING: [number, string][] = [[0, 'None'], [2, 'Up to 2'], [5, 'Up to 5'], [99, 'Any']];

export function FindMeal({ open, goToKitchen }: { open: (id: string) => void; goToKitchen: () => void }) {
  const { matches, goals, setGoals, options: chosen, setOptions, kitchenReady, tools, have, findBy, setFindBy, closestUsesGoals, setClosestUsesGoals } = useStore();
  const closest = findBy === 'kitchen';
  // With no tools ticked yet the tools switch would hide everything, so it waits until there are some.
  const noTools = tools.length === 0;
  const options = useMemo(() => ({ ...chosen, toolsOnly: chosen.toolsOnly && !noTools }), [chosen, noTools]);
  const found = useMemo(() => findMeals(matches, options), [matches, options]);

  const nearest = useMemo(
    () => (closest ? closestMeals(matches, have, { toolsOnly: options.toolsOnly, useGoals: closestUsesGoals }) : []),
    [closest, matches, have, options.toolsOnly, closestUsesGoals],
  );
  const results: (Match | Closest)[] = closest ? nearest : found;
  const showGoals = !closest || closestUsesGoals;

  // When nothing fits, name the one change that helps.
  const hint = useMemo(() => {
    if (found.length) return '';
    const tries: [Partial<MatchOptions>, string][] = [
      [{ toolsOnly: false }, 'turn off "Only with tools I have"'],
      [{ maxMissing: 5 }, 'allow up to 5 missing ingredients'],
      [{ maxMissing: 99 }, 'allow any number of missing ingredients'],
      [{ maxMissing: 99, toolsOnly: false }, 'allow any missing ingredients and tools'],
    ];
    for (const [change, words] of tries) {
      const n = findMeals(matches, { ...options, ...change }).length;
      if (n) return `${n} ${n === 1 ? 'recipe fits' : 'recipes fit'} if you ${words}.`;
    }
    return 'No recipe meets these calories and macros. Try loosening one of them.';
  }, [found, matches, options]);

  const closestHint =
    [...have].every((i) => i === 'salt' || i === 'pepper')
      ? 'Tick the ingredients you have in My kitchen first.'
      : closestUsesGoals && hasGoals(goals)
        ? 'Nothing close fits these calories and macros. Try loosening one, or turn a switch off.'
        : 'Nothing uses what you have yet. Turn off "Only with tools I have" or add more ingredients in My kitchen.';

  return (
    <View style={{ flex: 1 }}>
      <Header title="Find a meal">
        <Segments<FindBy> dark value={findBy} onChange={setFindBy} options={[['macros', 'By macros'], ['kitchen', 'Closest recipes']]} />
      </Header>
      <FlatList
        data={results}
        keyExtractor={(m) => m.recipe.id}
        renderItem={({ item }) => <RecipeRow match={item} kitchenReady={kitchenReady} count={'haveCount' in item ? `You have ${item.haveCount} of ${item.needCount}` : undefined} onPress={() => open(item.recipe.id)} />}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          <View style={{ paddingTop: 20, gap: 24 }}>
            {closest ? <Text style={s.body}>Recipes that need the fewest extra ingredients come first.</Text> : null}
            {closest ? (
              <View style={f.switchRow}>
                <Text style={[s.body, { flex: 1 }]}>Also fit my calories and macros</Text>
                <Switch
                  value={closestUsesGoals}
                  onValueChange={setClosestUsesGoals}
                  trackColor={{ true: color.leaf, false: color.line }}
                  thumbColor={color.white}
                  accessibilityLabel="Also fit my calories and macros"
                />
              </View>
            ) : null}
            {showGoals ? (
              <View style={{ gap: 10 }}>
                <Text style={s.h2} accessibilityRole="header">What you have left for this meal</Text>
                <View style={f.grid}>
                  {FIELDS.map(([key, label, unit]) => (
                    <View key={key} style={f.field}>
                      <Text style={s.note}>{label}</Text>
                      <View style={f.inputRow}>
                        <TextInput
                          style={f.input}
                          value={goals[key]}
                          onChangeText={(t) => setGoals({ ...goals, [key]: t.replace(/[^\d.,]/g, '') })}
                          keyboardType="decimal-pad"
                          placeholder="Any"
                          placeholderTextColor={color.soft}
                          accessibilityLabel={label}
                          maxLength={5}
                        />
                        <Text style={s.note}>{unit}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}
            {closest ? null : (
              <View style={{ gap: 10 }}>
                <Text style={s.h2} accessibilityRole="header">Missing ingredients allowed</Text>
                <Segments options={MISSING} value={options.maxMissing} onChange={(maxMissing) => setOptions({ ...chosen, maxMissing })} />
              </View>
            )}
            <View style={f.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={s.body}>Only with tools I have</Text>
                {noTools ? <Text style={s.note}>Starts working once you tick some tools in My kitchen.</Text> : null}
              </View>
              <Switch
                value={chosen.toolsOnly}
                onValueChange={(toolsOnly) => setOptions({ ...chosen, toolsOnly })}
                trackColor={{ true: color.leaf, false: color.line }}
                thumbColor={color.white}
                accessibilityLabel="Only with tools I have"
              />
            </View>
            {(closest ? have.size < 3 : !kitchenReady) ? (
              <View style={f.tip}>
                <Text style={s.body}>Tell the app what food and tools you have, and it can find meals you can make now.</Text>
                <Button label="Set up my kitchen" onPress={goToKitchen} />
              </View>
            ) : null}
            <Text style={s.h2} accessibilityRole="header">
              {closest
                ? nearest.length ? 'Closest recipes' : 'No close recipes yet'
                : found.length === 0 ? 'No meals fit yet' : `${found.length} ${found.length === 1 ? 'meal fits' : 'meals fit'}`}
            </Text>
          </View>
        }
        ListEmptyComponent={<Text style={[s.body, { paddingTop: 8 }]}>{closest ? closestHint : hint}</Text>}
      />
    </View>
  );
}

const f = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  field: { flexGrow: 1, flexBasis: '45%', backgroundColor: color.mist, borderRadius: 16, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 6 },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, minWidth: 0, fontFamily: display, fontSize: 28, color: color.ink, paddingVertical: 6 },
  switchRow: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  tip: { backgroundColor: color.mist, borderRadius: 16, padding: 18, gap: 14 },
});
