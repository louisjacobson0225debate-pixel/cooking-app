import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { matchesText, type Match } from '../lib/match.ts';
import { parseIngredient } from '../lib/parse.ts';
import { buildRecipe, perServing } from '../lib/recipe.ts';
import { useNav } from '../nav.tsx';
import { newId, useStore } from '../store.tsx';
import type { RawRecipe } from '../types.ts';
import { BAR_SPACE, Button, CheckRow, Empty, MacroLine, plural, RecipeRow, RoundButton, s, SearchBox, TopBar, type Icon } from '../ui/parts.tsx';
import { color } from '../ui/theme.ts';

function Row({ icon, title, count, onPress, first }: { icon: Icon; title: string; count?: number; onPress: () => void; first?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={count === undefined ? title : `${title}, ${plural(count, 'recipe')}`} style={({ pressed }) => [c.row, !first && c.divide, pressed && s.pressed]}>
      <Ionicons name={icon} size={21} color={color.soft} />
      <Text style={c.rowText}>{title}</Text>
      {count === undefined ? null : <><Text style={[c.rowText, { flex: 0, color: color.soft }]}>{count}</Text><Ionicons name="chevron-forward" size={18} color={color.soft} /></>}
    </Pressable>
  );
}

/** Name box for a new folder. Opens in place, so there is no pop-up to deal with. */
function NewFolder({ first }: { first?: boolean }) {
  const { addFolder } = useStore();
  const [name, setName] = useState<string | null>(null);
  if (name === null) return <Row first={first} icon="add" title="New folder" onPress={() => setName('')} />;
  const save = () => { if (name.trim()) addFolder(name); setName(null); };
  return (
    <View style={[c.row, !first && c.divide]}>
      <TextInput autoFocus style={[s.input, { flex: 1, minWidth: 0 }]} value={name} onChangeText={setName} placeholder="Folder name" placeholderTextColor={color.soft} accessibilityLabel="Folder name" keyboardAppearance="dark" returnKeyType="done" onSubmitEditing={save} />
      <RoundButton icon="checkmark" label="Save folder" onPress={save} />
    </View>
  );
}

export function Cookbook() {
  const { matches, favorites, myRecipes, folders, cooked } = useStore();
  const { open } = useNav();
  const [query, setQuery] = useState('');

  const lists = useMemo(() => {
    const fav = new Set(favorites);
    const filed = new Set(folders.flatMap((f) => f.recipeIds));
    const made = (m: Match) => m.recipe.source === 'mine' || m.recipe.source === 'variation';
    const all: { title: string; icon: Icon; test: (m: Match) => boolean }[] = [
      { title: 'All', icon: 'grid-outline', test: (m) => made(m) || fav.has(m.recipe.id) || filed.has(m.recipe.id) || !!cooked[m.recipe.id] },
      { title: 'Favorites', icon: 'heart-outline', test: (m) => fav.has(m.recipe.id) },
      { title: 'My recipes', icon: 'document-text-outline', test: (m) => m.recipe.source === 'mine' },
      { title: 'Variations', icon: 'layers-outline', test: (m) => m.recipe.source === 'variation' },
      { title: 'Cooked', icon: 'checkmark-done-outline', test: (m) => !!cooked[m.recipe.id] },
    ];
    return all.map((l) => ({ ...l, found: matches.filter(l.test) }));
  }, [matches, favorites, myRecipes, folders, cooked]);
  const found = query.trim() ? lists[0].found.filter((m) => matchesText(m.recipe, query)) : [];

  return (
    <View style={{ flex: 1 }}>
      <View style={s.topBar}>
        <RoundButton icon="add" label="Add a recipe" onPress={() => open({ name: 'addLink' })} />
        <Text style={s.topTitle} accessibilityRole="header">Cookbook</Text>
        <View style={{ width: 46 }} />
      </View>
      <View style={{ paddingHorizontal: 16, paddingBottom: 14 }}><SearchBox placeholder="Search your recipes" value={query} onChangeText={setQuery} onClear={() => setQuery('')} /></View>
      <ScrollView contentContainerStyle={{ paddingBottom: BAR_SPACE }} keyboardShouldPersistTaps="handled">
        {query.trim() ? (
          found.length ? found.map((m) => <RecipeRow key={m.recipe.id} match={m} />) : <Empty title="Not in your cookbook" text="This looks through recipes you saved, wrote, built or cooked. Search all recipes from Explore." />
        ) : (
          <>
            <View style={c.panel}>
              {lists.map((l, n) => <Row key={l.title} first={!n} icon={l.icon} title={l.title} count={l.found.length} onPress={() => open({ name: 'list', title: l.title, pick: (all) => all.filter(l.test) })} />)}
            </View>
            <View style={[c.panel, { marginTop: 14 }]}>
              <Row first icon="link-outline" title="Add from a link" onPress={() => open({ name: 'addLink' })} />
              <Row icon="create-outline" title="Write a recipe" onPress={() => open({ name: 'newRecipe' })} />
            </View>
            <Text style={c.label}>Folders</Text>
            <View style={c.panel}>
              {folders.map((f, n) => <Row key={f.id} first={!n} icon="folder-outline" title={f.name} count={f.recipeIds.length} onPress={() => open({ name: 'folder', id: f.id })} />)}
              <NewFolder first={!folders.length} />
            </View>
            <Text style={[s.note, { paddingHorizontal: 32, paddingTop: 10 }]}>Group recipes into folders so they are easier to find. Add one from the folder button on any recipe.</Text>
          </>
        )}
      </ScrollView>
    </View>
  );
}

export function FolderScreen({ id }: { id: string }) {
  const { folders, byId, deleteFolder } = useStore();
  const { back } = useNav();
  const [sure, setSure] = useState(false);
  const folder = folders.find((f) => f.id === id);
  if (!folder) return <TopBar title="Folder" />;
  const found = folder.recipeIds.map((r) => byId.get(r)).filter((m) => m !== undefined);
  return (
    <View style={{ flex: 1 }}>
      <TopBar title={folder.name} right={<RoundButton icon="trash-outline" label="Delete folder" onPress={() => setSure(!sure)} />} />
      {sure ? (
        <View style={{ padding: 20, gap: 10 }}>
          <Text style={s.body}>Delete this folder? The recipes in it stay in your cookbook.</Text>
          <Button label="Delete folder" onPress={() => { back(); deleteFolder(id); }} />
          <Button quiet label="Keep it" onPress={() => setSure(false)} />
        </View>
      ) : null}
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {found.map((m) => <RecipeRow key={m.recipe.id} match={m} />)}
        {found.length ? null : <Empty title="Nothing in here yet" text="Open any recipe and press the folder button to add it." />}
      </ScrollView>
    </View>
  );
}

/** Tick the folders a recipe belongs in. */
export function FolderPicker({ recipeId }: { recipeId: string }) {
  const { folders, toggleInFolder } = useStore();
  return (
    <View style={{ flex: 1 }}>
      <TopBar title="Add to folder" />
      <ScrollView keyboardShouldPersistTaps="handled">
        {folders.map((f) => <CheckRow key={f.id} label={f.name} on={f.recipeIds.includes(recipeId)} onPress={() => toggleInFolder(f.id, recipeId)} />)}
        <View style={[c.panel, { marginTop: 20 }]}><NewFolder first /></View>
      </ScrollView>
    </View>
  );
}

/** Write or change a recipe of your own. One ingredient or step on each line. */
export function NewRecipe({ id, draft }: { id?: string; draft?: RawRecipe }) {
  const { myRecipes, saveRecipe } = useStore();
  const { swap, back } = useNav();
  const editing = myRecipes.find((r) => r.id === id);
  const old = editing ?? draft;
  const [title, setTitle] = useState(old?.title ?? '');
  const [servings, setServings] = useState(String(old?.servings ?? 2));
  const [food, setFood] = useState(old?.ingredients.map((i) => `${i.measure} ${i.name}`.trim()).join('\n') ?? '');
  const [steps, setSteps] = useState(old?.steps.join('\n') ?? '');
  const lines = (t: string) => t.split('\n').map((l) => l.trim()).filter(Boolean);
  const [made] = useState(() => newId('mine'));
  const recipe = useMemo<RawRecipe>(() => ({
    ...(old ?? { id: made, category: 'My recipe', source: 'mine' as const }),
    title: title.trim(),
    servings: Math.min(24, Math.max(1, Number(servings) || 1)),
    ingredients: lines(food).map(parseIngredient),
    steps: lines(steps).map((l) => l.replace(/^(step\s*)?\d+[.):]\s*/i, '')),
  }), [title, servings, food, steps]);
  const ready = recipe.title && recipe.ingredients.length && recipe.steps.length;

  const save = () => {
    saveRecipe(recipe);
    if (editing) back();
    else swap({ name: 'recipe', id: recipe.id });
  };

  return (
    <View style={{ flex: 1 }}>
      <TopBar title={editing ? 'Edit recipe' : draft ? 'Check the recipe' : 'Write a recipe'} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {draft ? <Text style={s.note}>Here is what I found. Fix anything that looks wrong, then save it.{draft.servings ? '' : ' It doesn’t say how many it serves, so check that too, because the macros depend on it.'}</Text> : null}
        <View style={{ gap: 8 }}><Text style={c.field}>Name</Text><TextInput style={s.input} value={title} onChangeText={setTitle} placeholder="Sunday chili" placeholderTextColor={color.faint} accessibilityLabel="Name" keyboardAppearance="dark" /></View>
        <View style={{ gap: 8 }}><Text style={c.field}>Servings</Text><TextInput style={[s.input, { width: 96 }]} value={servings} onChangeText={(v) => setServings(v.replace(/\D/g, ''))} keyboardType="number-pad" accessibilityLabel="Servings" keyboardAppearance="dark" /></View>
        <View style={{ gap: 8 }}><Text style={c.field}>Ingredients, one per line</Text><TextInput multiline style={[s.input, { minHeight: 160 }]} value={food} onChangeText={setFood} placeholder={'1 lb ground beef\n2 cans black beans\n1 yellow onion'} placeholderTextColor={color.faint} accessibilityLabel="Ingredients, one per line" keyboardAppearance="dark" /></View>
        <View style={{ gap: 8 }}><Text style={c.field}>Steps, one per line</Text><TextInput multiline style={[s.input, { minHeight: 160 }]} value={steps} onChangeText={setSteps} placeholder={'Brown the beef.\nAdd everything else and simmer.'} placeholderTextColor={color.faint} accessibilityLabel="Steps, one per line" keyboardAppearance="dark" /></View>
        {recipe.ingredients.length ? <View style={{ gap: 8 }}><Text style={c.field}>Macros so far, one serving</Text><MacroLine macros={perServing(buildRecipe(recipe))} /></View> : null}
      </ScrollView>
      <View style={s.foot}><Button label="Save recipe" disabled={!ready} onPress={save} /></View>
    </View>
  );
}

const c = StyleSheet.create({
  panel: { backgroundColor: color.card, borderRadius: 24, marginHorizontal: 16, paddingHorizontal: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 62 },
  divide: { borderTopWidth: 1, borderColor: color.line },
  rowText: { flex: 1, fontSize: 19, fontWeight: '600', color: color.text },
  label: { fontSize: 18, fontWeight: '600', color: color.soft, paddingHorizontal: 32, paddingTop: 34, paddingBottom: 10 },
  field: { fontSize: 16, fontWeight: '600', color: color.soft },
});
