import Ionicons from '@expo/vector-icons/Ionicons';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LESSONS } from '../data/lessons.ts';
import { useNav } from '../nav.tsx';
import { useStore } from '../store.tsx';
import { Button, cap, Chip, RoundButton, s } from '../ui/parts.tsx';
import { color, display } from '../ui/theme.ts';

/** One step at a time in large type, with the screen kept on. */
export function CookMode({ id }: { id: string }) {
  const { markCooked, byId } = useStore();
  const { open, back } = useNav();
  const recipe = byId.get(id)!.recipe;
  const [step, setStep] = useState(0);
  const [showFood, setShowFood] = useState(false);
  const last = step === recipe.steps.length - 1;

  useEffect(() => {
    // Some browsers refuse this. Cooking still works, the screen just dims as usual.
    activateKeepAwakeAsync('cooking').catch(() => {});
    return () => { deactivateKeepAwake('cooking').catch(() => {}); };
  }, []);

  const skills = LESSONS.filter((l) => l.section === 'technique' && l.recipes?.test(recipe.steps[step])).slice(0, 3);

  const go = (n: number) => { setStep(n); setShowFood(false); };

  return (
    <View style={c.screen}>
      <View style={c.top}>
        <Text style={c.count}>Step {step + 1} of {recipe.steps.length}</Text>
        <RoundButton icon="close" label="Stop cooking" onPress={back} />
      </View>
      <View style={c.track}><View style={[c.done, { width: `${((step + 1) / recipe.steps.length) * 100}%` }]} /></View>
      <ScrollView key={step} style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingTop: 28, gap: 28 }}>
        <Text style={[c.step, recipe.steps[step].length > 260 && { fontSize: 22, lineHeight: 32 }]}>{recipe.steps[step]}</Text>
        {skills.length ? <View style={s.chips}>{skills.map((l) => <Chip key={l.id} label={`How to ${l.title.toLowerCase()}`} icon="chevron-forward" onPress={() => open({ name: 'lesson', id: l.id })} />)}</View> : null}
        <View>
          <Pressable onPress={() => setShowFood(!showFood)} style={c.food} accessibilityRole="button" aria-expanded={showFood}>
            <Text style={c.foodText}>Ingredients</Text>
            <Ionicons name={showFood ? 'chevron-up' : 'chevron-down'} size={22} color={color.text} />
          </Pressable>
          {showFood
            ? recipe.ingredients.map((i, n) => (
                <View key={n} style={c.item}>
                  <Text style={[s.body, { flex: 1, color: color.text }]}>{cap(i.name)}</Text>
                  <Text style={[s.note, { color: color.soft, maxWidth: '45%', textAlign: 'right' }]}>{i.measure}</Text>
                </View>
              ))
            : null}
        </View>
      </ScrollView>
      <View style={c.buttons}>
        {step > 0 ? (
          <Pressable onPress={() => go(step - 1)} style={c.back} accessibilityRole="button" accessibilityLabel="Previous step">
            <Ionicons name="arrow-back" size={24} color={color.text} />
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }}>
          <Button label={last ? 'I cooked this' : 'Next step'} icon={last ? 'checkmark' : undefined} onPress={() => { if (last) { markCooked(recipe.id); back(); } else go(step + 1); }} />
        </View>
      </View>
    </View>
  );
}

const c = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, paddingLeft: 20 },
  count: { fontFamily: display, fontSize: 20, color: color.text },
  track: { height: 4, backgroundColor: color.raised },
  done: { height: 4, backgroundColor: '#C8F08F' },
  step: { fontFamily: display, fontSize: 28, lineHeight: 39, color: color.text },
  food: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 50, borderTopWidth: 1, borderColor: color.raised },
  foodText: { fontSize: 17, fontWeight: '600', color: color.text },
  item: { flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: 44, borderTopWidth: 1, borderColor: color.raised, paddingVertical: 6 },
  buttons: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  back: { width: 58, height: 52, borderRadius: 26, backgroundColor: color.raised, alignItems: 'center', justifyContent: 'center' },
});
