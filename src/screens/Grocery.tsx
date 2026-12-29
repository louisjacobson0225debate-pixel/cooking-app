import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';
import { CATALOG, ITEMS, PLACES, type Place } from '../data/foods.ts';
import { bySection, type GroceryItem, type ListItem } from '../lib/groceries.ts';
import { foodIn, parseIngredient } from '../lib/parse.ts';
import { useNav } from '../nav.tsx';
import { useStore } from '../store.tsx';
import { BAR_SPACE, Button, cap, CheckRow, Chip, Empty, plural, RoundButton, s, SearchBox, Segments, TopBar } from '../ui/parts.tsx';
import { color, display, placeTint } from '../ui/theme.ts';
import { placeName, searchFoods } from './Kitchen.tsx';

type Show = 'all' | 'mine' | 'recipes';
type Row = { kind: 'mine'; item: ListItem } | { kind: 'recipe'; item: GroceryItem };

const usesText = (g: GroceryItem) => {
  const amounts = [...new Set(g.uses.map((u) => u.measure.trim()).filter(Boolean))];
  return amounts.length ? amounts.join(' + ') : plural(g.uses.length, 'recipe');
};

/** Type anything and add it. Known foods are suggested, keeping the amount you typed. */
function AddBar() {
  const { addToList } = useStore();
  const { open } = useNav();
  const [text, setText] = useState('');
  const input = useRef<TextInputInstance>(null);
  const typed = parseIngredient(text);
  const ideas = text.trim().length > 1 ? searchFoods(typed.name).slice(0, 8) : [];
  const add = (t: string) => { addToList(t); setText(''); input.current?.focus(); };
  return (
    <View style={{ gap: 10 }}>
      <View style={g.add}>
        <TextInput
          ref={input}
          style={g.addInput}
          value={text}
          onChangeText={setText}
          placeholder="Add an item, like 2 lb steak"
          placeholderTextColor={color.soft}
          accessibilityLabel="Add to your grocery list"
          keyboardAppearance="dark"
          returnKeyType="done"
          submitBehavior="submit"
          onSubmitEditing={() => { if (text.trim()) add(text); }}
        />
        <Pressable onPress={() => (text.trim() ? add(text) : input.current?.focus())} style={({ pressed }) => [g.addButton, pressed && s.pressed]} accessibilityRole="button" accessibilityLabel="Add item">
          <Ionicons name="add" size={26} color={color.black} />
        </Pressable>
      </View>
      {ideas.length ? (
        <View style={s.chips}>{ideas.map((i) => <Chip key={i} label={i} icon="add" say={`Add ${i}`} onPress={() => add(`${typed.measure} ${i}`)} />)}</View>
      ) : (
        <View style={s.chips}><Chip label="Browse ingredients" icon="chevron-forward" onPress={() => open({ name: 'pickFood' })} /></View>
      )}
    </View>
  );
}

export function Grocery() {
  const { groceries, myList, toggleGrocery, removeGrocery, toggleListItem, removeListItem, clearBought } = useStore();
  const { goTo } = useNav();
  const [show, setShow] = useState<Show>('all');
  const rows = useMemo<Row[]>(() => [
    ...(show === 'recipes' ? [] : myList.map((item) => ({ kind: 'mine' as const, item }))),
    ...(show === 'mine' ? [] : groceries.map((item) => ({ kind: 'recipe' as const, item }))),
  ], [show, myList, groceries]);
  const left = rows.filter((r) => !r.item.done);
  const done = rows.filter((r) => r.item.done);
  const ticked = [...groceries, ...myList].filter((i) => i.done).length;
  const sections = useMemo(() => bySection(left, (r) => (r.kind === 'mine' ? parseIngredient(r.item.text).name : r.item.name)), [rows]);

  const line = (r: Row) => {
    const [name, toggle, remove, id] = r.kind === 'mine'
      ? [r.item.text, () => toggleListItem(r.item.id), () => removeListItem(r.item.id), r.item.id]
      : [r.item.name, () => toggleGrocery(r.item.name), () => removeGrocery(r.item.name), r.item.name];
    return (
      <CheckRow
        key={id}
        strike
        label={cap(name)}
        detail={r.kind === 'recipe' ? usesText(r.item) : undefined}
        on={r.item.done}
        onPress={toggle}
        right={<Pressable onPress={remove} style={g.remove} accessibilityRole="button" accessibilityLabel={`Remove ${name}`}><Ionicons name="close" size={18} color={color.faint} /></Pressable>}
      />
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={g.top}>
        <Text style={s.h1} accessibilityRole="header">Grocery</Text>
        <Text style={s.note}>{left.length ? `${left.length} to buy` : ''}</Text>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: BAR_SPACE }} keyboardShouldPersistTaps="handled">
        <View style={{ paddingHorizontal: 20, gap: 18 }}>
          {show === 'recipes' ? null : <AddBar />}
          <Segments options={[['all', 'All'], ['mine', 'My list'], ['recipes', 'From recipes']]} value={show} onChange={setShow} />
        </View>
        {sections.map(({ title, data }) => (
          <View key={title}>
            <Text style={g.section} accessibilityRole="header">{title}</Text>
            {data.map(line)}
          </View>
        ))}
        {done.length ? <><Text style={g.section} accessibilityRole="header">In the cart</Text>{done.map(line)}</> : null}
        {rows.length ? null : show === 'recipes' ? (
          <Empty title="Nothing from recipes" text="Plan some meals, then make a list from the whole week. Or add missing ingredients from any recipe.">
            <Button quiet label="Open the planner" onPress={() => goTo('planner')} />
          </Empty>
        ) : (
          <Empty title="Your list is empty" text="Type what you need above. It doesn’t have to be food." />
        )}
        {ticked ? (
          <View style={{ padding: 20, paddingTop: 28, gap: 10 }}>
            <Button label="Put bought food in my kitchen" icon="checkmark" onPress={() => clearBought(true)} />
            <Button quiet label="Just clear ticked items" onPress={() => clearBought(false)} />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

/** The whole ingredient catalogue, for adding to the list by tapping. */
export function PickFood() {
  const { myList, addToList, removeListItem } = useStore();
  const [place, setPlace] = useState<Place>('fridge');
  const [query, setQuery] = useState('');
  const listed = useMemo(() => new Map(myList.filter((i) => !i.done).map((i) => [foodIn(i.text)?.item ?? i.text, i.id])), [myList]);
  const chip = (item: string) => {
    const tint = placeTint[ITEMS.get(item)?.place ?? 'pantry'];
    const id = listed.get(item);
    return <Chip key={item} label={item} icon={id ? 'checkmark' : undefined} on={!!id} bg={id ? tint.bg : tint.dark} ink={id ? tint.ink : tint.light} onPress={() => (id ? removeListItem(id) : addToList(item))} />;
  };
  const found = searchFoods(query);
  return (
    <View style={{ flex: 1 }}>
      <TopBar title="Add to my list" />
      <View style={{ paddingHorizontal: 16 }}><Segments options={PLACES.map(({ id: p }) => [p, placeName[p]] as [Place, string])} value={place} onChange={(p) => { setPlace(p); setQuery(''); }} /></View>
      <ScrollView key={place} contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        {query.trim() ? (
          <View style={s.chips}>{found.map(chip)}{found.length ? null : <Chip label={`Add “${query.trim()}”`} icon="add" onPress={() => { addToList(query); setQuery(''); }} />}</View>
        ) : (
          CATALOG[place].map(({ title, items }) => <View key={title}><Text style={g.group}>{title}</Text><View style={s.chips}>{items.map(chip)}</View></View>)
        )}
      </ScrollView>
      <View style={s.foot}><SearchBox placeholder="Search ingredients" value={query} onChangeText={setQuery} onClear={() => setQuery('')} /></View>
    </View>
  );
}

const g = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 14 },
  add: { flexDirection: 'row', alignItems: 'center', backgroundColor: color.raised, borderRadius: 27, paddingLeft: 18, paddingRight: 5, minHeight: 54 },
  addInput: { flex: 1, minWidth: 0, fontSize: 17, color: color.text, paddingVertical: 12 },
  addButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#C8F08F', alignItems: 'center', justifyContent: 'center' },
  section: { fontFamily: display, fontSize: 18, lineHeight: 23, color: color.soft, paddingHorizontal: 20, paddingTop: 28, paddingBottom: 4 },
  group: { fontSize: 16, fontWeight: '600', color: color.soft, marginTop: 16, marginBottom: 10 },
  remove: { width: 40, height: 44, alignItems: 'flex-end', justifyContent: 'center' },
});
