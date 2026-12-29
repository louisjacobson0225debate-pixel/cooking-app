import { useMemo } from 'react';
import { FlatList, Text, View } from 'react-native';
import type { Match } from '../lib/match.ts';
import { useStore } from '../store.tsx';
import { Empty, plural, RecipeCard, s, TopBar } from '../ui/parts.tsx';

export function RecipeList({ title, about, pick }: { title: string; about?: string; pick: (matches: Match[]) => Match[] }) {
  const { matches } = useStore();
  const shown = useMemo(() => pick(matches), [matches, pick]);
  return (
    <View style={{ flex: 1 }}>
      <TopBar title={title} />
      <FlatList
        data={shown}
        numColumns={2}
        keyExtractor={(m) => m.recipe.id}
        columnWrapperStyle={s.grid}
        contentContainerStyle={{ gap: 24, paddingBottom: 40 }}
        renderItem={({ item }) => <RecipeCard match={item} />}
        ListHeaderComponent={
          <View style={{ paddingHorizontal: 20, paddingTop: 6 }}>
            {about ? <Text style={s.note}>{about}</Text> : null}
            {shown.length ? <Text style={s.note}>{plural(shown.length, 'recipe')}</Text> : null}
          </View>
        }
        ListEmptyComponent={<Empty title="Nothing here yet" text="Recipes that fit will show up here." />}
      />
    </View>
  );
}
