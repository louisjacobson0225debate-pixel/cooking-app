import Ionicons from '@expo/vector-icons/Ionicons';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useStore } from '../store.tsx';
import type { Recipe } from '../types.ts';
import { Button, cap, s } from '../ui/parts.tsx';
import { useSheetTop } from '../ui/sheet.ts';
import { color, display } from '../ui/theme.ts';

/** One step at a time in large type, with the screen kept on. */
export function CookMode({ recipe, close }: { recipe: Recipe; close: () => void }) {
  const { markCooked } = useStore();
  const sheetTop = useSheetTop();
  const [step, setStep] = useState(0);
  const [showFood, setShowFood] = useState(false);
  const last = step === recipe.steps.length - 1;

  useEffect(() => {
    // Some browsers refuse this. Cooking still works, the screen just dims as usual.
    activateKeepAwakeAsync('cooking').catch(() => {});
    return () => { deactivateKeepAwake('cooking').catch(() => {}); };
  }, []);

  const go = (n: number) => { setStep(n); setShowFood(false); };

  return (
    <View style={[c.screen, { paddingTop: sheetTop }]}>
      <View style={c.top}>
        <Text style={c.count}>Step {step + 1} of {recipe.steps.length}</Text>
        <Pressable onPress={close} style={c.round} accessibilityRole="button" accessibilityLabel="Stop cooking">
          <Ionicons name="close" size={24} color={color.ink} />
        </Pressable>
      </View>
      <View style={c.track}><View style={[c.done, { width: `${((step + 1) / recipe.steps.length) * 100}%` }]} /></View>
      <ScrollView key={step} style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingTop: 28, gap: 28 }}>
        <Text style={[c.step, recipe.steps[step].length > 260 && { fontSize: 22, lineHeight: 32 }]}>{recipe.steps[step]}</Text>
        <View>
          <Pressable onPress={() => setShowFood(!showFood)} style={c.food} accessibilityRole="button" aria-expanded={showFood}>
            <Text style={c.foodText}>Ingredients</Text>
            <Ionicons name={showFood ? 'chevron-up' : 'chevron-down'} size={22} color={color.white} />
          </Pressable>
          {showFood
            ? recipe.ingredients.map((i, n) => (
                <View key={n} style={c.item}>
                  <Text style={[s.body, { flex: 1, color: color.white }]}>{cap(i.name)}</Text>
                  <Text style={[s.note, { color: color.light, maxWidth: '45%', textAlign: 'right' }]}>{i.measure}</Text>
                </View>
              ))
            : null}
        </View>
      </ScrollView>
      <View style={c.buttons}>
        {step > 0 ? (
          <Pressable onPress={() => go(step - 1)} style={c.back} accessibilityRole="button" accessibilityLabel="Previous step">
            <Ionicons name="arrow-back" size={24} color={color.white} />
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }}>
          <Button quiet label={last ? 'I cooked this' : 'Next step'} icon={last ? 'checkmark' : undefined} onPress={() => { if (last) { markCooked(recipe.id); close(); } else go(step + 1); }} />
        </View>
      </View>
    </View>
  );
}

const c = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.ink },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, paddingLeft: 20 },
  count: { fontFamily: display, fontSize: 20, color: color.white },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.white, alignItems: 'center', justifyContent: 'center' },
  track: { height: 4, backgroundColor: color.charcoal },
  done: { height: 4, backgroundColor: color.white },
  step: { fontFamily: display, fontSize: 28, lineHeight: 39, color: color.white },
  food: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 50, borderTopWidth: 1, borderColor: color.charcoal },
  foodText: { fontSize: 17, fontWeight: '600', color: color.white },
  item: { flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: 44, borderTopWidth: 1, borderColor: color.charcoal, paddingVertical: 6 },
  buttons: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 34 },
  back: { width: 58, height: 50, borderRadius: 14, backgroundColor: color.charcoal, alignItems: 'center', justifyContent: 'center' },
});
