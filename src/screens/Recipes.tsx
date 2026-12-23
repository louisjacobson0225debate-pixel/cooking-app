import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { byIngredientCount } from '../lib/match.ts';
import { useStore } from '../store.tsx';
import { Header, RecipeCard, s, SearchBox } from '../ui/parts.tsx';
import { color, display } from '../ui/theme.ts';

function OnlineNote() {
  const { status, onlineCount, refresh } = useStore();
  if (status === 'preview') return <Text style={s.note}>Preview with a sample of {onlineCount} online recipes. The full app loads all of them.</Text>;
  if (status === 'ready') return <Text style={s.note}>{onlineCount} online recipes from TheMealDB</Text>;
  if (status === 'loading')
    return (
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <ActivityIndicator color={color.soft} />
        <Text style={s.note}>Getting online recipes{onlineCount ? ` (${onlineCount} so far)` : ''}</Text>
      </View>
    );
  return (
    <Pressable onPress={refresh} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}>
      <Text style={[s.note, { color: color.ink }]}>
        {status === 'offline' ? "Can't reach the online recipes. " : 'Some online recipes did not load. '}
        <Text style={{ fontWeight: '700', textDecorationLine: 'underline' }}>Try again</Text>
      </Text>
    </Pressable>
  );
}

function CountInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <TextInput
      style={c.count}
      value={value}
      onChangeText={(t) => onChange(t.replace(/\D/g, ''))}
      keyboardType="number-pad"
      placeholder="Any"
      placeholderTextColor={color.soft}
      accessibilityLabel={label}
      maxLength={2}
    />
  );
}

export function Recipes({ open }: { open: (id: string) => void }) {
  const { matches, search, kitchenReady, favorites, cooked } = useStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [searching, setSearching] = useState(false);
  const [failed, setFailed] = useState(false);

  const categories = useMemo(() => ['All', 'Saved', 'Cooked', ...[...new Set(matches.map((m) => m.recipe.category))].sort()], [matches]);
  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return byIngredientCount(matches, from, to).filter(({ recipe: r }) => {
      if (category === 'Saved' ? !favorites.includes(r.id) : category === 'Cooked' ? !cooked[r.id] : category !== 'All' && r.category !== category) return false;
      const text = `${r.title} ${r.area ?? ''} ${r.ingredients.map((i) => i.name).join(' ')}`.toLowerCase();
      return words.every((w) => text.includes(w));
    });
  }, [matches, query, category, from, to, favorites, cooked]);
  const counting = !!from || !!to;

  const submit = async () => {
    if (!query.trim()) return;
    setSearching(true);
    setFailed(false);
    try {
      await search(query.trim());
    } catch {
      setFailed(true);
    }
    setSearching(false);
  };

  return (
    <View style={{ flex: 1 }}>
      <Header title="Recipes">
        <SearchBox
          placeholder="Search by dish or ingredient"
          value={query}
          onChangeText={(t) => { setQuery(t); setFailed(false); }}
          onSubmitEditing={submit}
          onClear={() => { setQuery(''); setFailed(false); }}
        />
      </Header>
      <FlatList
        data={shown}
        keyExtractor={(m) => m.recipe.id}
        renderItem={({ item }) => <RecipeCard match={item} kitchenReady={kitchenReady} onPress={() => open(item.recipe.id)} />}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          <View style={{ paddingBottom: 16, gap: 10 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={c.tabs} contentContainerStyle={{ gap: 22, paddingHorizontal: 20 }}>
              {categories.map((name) => (
                <Pressable key={name} onPress={() => setCategory(name)} accessibilityRole="button" aria-selected={name === category} style={[c.tab, name === category && c.tabOn]}>
                  <Text style={[c.tabText, name === category && { color: color.ink }]}>{name}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <View style={c.countRow}>
              <Text style={[s.body, { flex: 1 }]}>Number of ingredients</Text>
              <CountInput label="Fewest ingredients" value={from} onChange={setFrom} />
              <Text style={s.note}>to</Text>
              <CountInput label="Most ingredients" value={to} onChange={setTo} />
            </View>
            {counting ? (
              <View style={c.countRow}>
                <Text style={[s.note, { flex: 1 }]}>{shown.length} {shown.length === 1 ? 'recipe' : 'recipes'}, fewest ingredients first</Text>
                <Pressable onPress={() => { setFrom(''); setTo(''); }} accessibilityRole="button" style={c.clear}>
                  <Text style={c.clearText}>Clear</Text>
                </Pressable>
              </View>
            ) : (
              <OnlineNote />
            )}
          </View>
        }
        ListEmptyComponent={
          <Text style={[s.body, { paddingVertical: 32 }]}>
            {category === 'Saved' && !favorites.length ? 'Nothing saved yet. Open a recipe and tap the heart.' : category === 'Cooked' && !Object.keys(cooked).length ? 'Nothing cooked yet. Open a recipe and tap Start cooking.' : searching ? 'Searching online…' : counting ? 'No recipes have that many ingredients. Try a wider range.' : failed ? "Couldn't search online. Check your connection and try again." : 'No recipes match. Try another dish or ingredient, or press Search on the keyboard to look online.'}
          </Text>
        }
      />
    </View>
  );
}

const c = StyleSheet.create({
  tabs: { marginHorizontal: -20, borderBottomWidth: 1, borderColor: color.line },
  tab: { minHeight: 52, justifyContent: 'center', borderBottomWidth: 3, borderColor: 'transparent' },
  tabOn: { borderColor: color.ink },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  count: { width: 64, height: 46, borderRadius: 12, backgroundColor: color.mist, textAlign: 'center', fontFamily: display, fontSize: 20, color: color.ink },
  clear: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 },
  clearText: { fontSize: 16, fontWeight: '700', color: color.ink, textDecorationLine: 'underline' },
  tabText: { fontFamily: display, fontSize: 17, color: color.soft },
});
