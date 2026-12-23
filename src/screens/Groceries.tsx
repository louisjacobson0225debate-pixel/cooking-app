import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { bySection, type GroceryItem } from '../lib/groceries.ts';
import { useStore } from '../store.tsx';
import { Button, cap, CheckRow, Header, s, SearchBox } from '../ui/parts.tsx';
import { color } from '../ui/theme.ts';

/** "1 lb, 2 cups" for one or two uses, or how many recipes want it. */
function amount({ uses }: GroceryItem): string | undefined {
  const measures = uses.map((u) => u.measure).filter(Boolean);
  if (uses.length > 2) return `For ${new Set(uses.map((u) => u.recipe)).size} recipes`;
  return measures.join(', ') || undefined;
}

export function Groceries({ goToPlan }: { goToPlan: () => void }) {
  const { groceries, addGrocery, toggleGrocery, clearBought } = useStore();
  const [text, setText] = useState('');
  const bought = groceries.filter((g) => g.done).length;
  const add = () => {
    if (!text.trim()) return;
    addGrocery(text);
    setText('');
  };

  return (
    <View style={{ flex: 1 }}>
      <Header title="Groceries">
        <SearchBox icon="add" placeholder="Add an item" value={text} onChangeText={setText} onSubmitEditing={add} submitBehavior="submit" returnKeyType="done" onClear={() => setText('')} />
      </Header>
      <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingBottom: 32 }}>
        {text.trim() ? <View style={g.block}><Button label={`Add "${text.trim()}"`} icon="add" onPress={add} /></View> : null}
        {bought ? (
          <View style={g.block}>
            <Button label={`Move ${bought} bought to My kitchen`} icon="basket-outline" onPress={() => clearBought(true)} />
            <Button quiet label="Just remove them" onPress={() => clearBought(false)} />
          </View>
        ) : null}
        {bySection(groceries).map((section) => (
          <View key={section.title}>
            <View style={g.section}><Text style={[s.h2, { fontSize: 19 }]} accessibilityRole="header">{section.title}</Text></View>
            {section.data.map((item) => (
              <CheckRow key={item.name} strike label={cap(item.name)} detail={amount(item)} on={item.done} onPress={() => toggleGrocery(item.name)} />
            ))}
          </View>
        ))}
        {!groceries.length && !text.trim() ? (
          <View style={g.block}>
            <Text style={s.body}>Your list is empty. Plan some meals and the app will list what you still need to buy.</Text>
            <Button label="Plan meals" onPress={goToPlan} />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const g = StyleSheet.create({
  block: { padding: 20, gap: 10 },
  section: { backgroundColor: color.mist, minHeight: 46, justifyContent: 'center', paddingHorizontal: 20 },
});
