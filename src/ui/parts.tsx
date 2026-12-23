import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Switch, Text, TextInput, View, type TextInputProps } from 'react-native';
import type { Match } from '../lib/match.ts';
import type { Macros, Recipe } from '../types.ts';
import { Bowl } from './Bowl.tsx';
import { color, display, macroColor } from './theme.ts';

export const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export function Header({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <View style={s.header}>
      <Text style={s.h1} accessibilityRole="header">{title}</Text>
      {children}
    </View>
  );
}

export function SearchBox({ onClear, icon = 'search', ...input }: TextInputProps & { onClear: () => void; icon?: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={s.search}>
      <Ionicons name={icon} size={20} color={color.soft} />
      <TextInput
        style={s.searchInput}
        placeholderTextColor={color.soft}
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel={input.placeholder}
        {...input}
      />
      {input.value ? (
        <Pressable onPress={onClear} hitSlop={12} accessibilityRole="button" accessibilityLabel="Clear">
          <Ionicons name="close-circle" size={20} color={color.soft} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** A row of choices where one is picked. `dark` is for use on the green header. */
export function Segments<T extends string | number>({ options, value, onChange, dark }: { options: [T, string][]; value: T; onChange: (v: T) => void; dark?: boolean }) {
  return (
    <View style={[s.segments, dark && { backgroundColor: color.charcoal }]}>
      {options.map(([id, label]) => {
        const on = id === value;
        return (
          <Pressable
            key={id}
            onPress={() => onChange(id)}
            accessibilityRole="button"
            aria-selected={on}
            style={[s.segment, on && { backgroundColor: dark ? color.white : color.ink }]}
          >
            <Text style={[s.segmentText, dark && !on && { color: color.white }, on && { color: dark ? color.ink : color.white, fontWeight: '700' }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** `quiet` is the grey version, for the second choice beside a main button. */
export function Button({ label, icon, quiet, onPress }: { label: string; icon?: keyof typeof Ionicons.glyphMap; quiet?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.button, quiet && { backgroundColor: color.mist }, pressed && { opacity: 0.8 }]}>
      {icon ? <Ionicons name={icon} size={20} color={quiet ? color.ink : color.white} /> : null}
      <Text style={[s.buttonText, quiet && { color: color.ink }]}>{label}</Text>
    </Pressable>
  );
}

/** Black when on. The web version needs its own thumb colour or it turns teal. */
export function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (on: boolean) => void }) {
  const web = { activeThumbColor: color.white } as object;
  return <Switch value={value} onValueChange={onChange} trackColor={{ true: color.ink, false: color.light }} thumbColor={color.white} accessibilityLabel={label} {...web} />;
}

/** One line of a checklist: name on the left, detail and tick on the right. */
export function CheckRow({ label, detail, on, strike, onPress }: { label: string; detail?: string; on: boolean; strike?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="checkbox"
      aria-checked={on}
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      style={({ pressed }) => [s.row, pressed && { backgroundColor: color.mist }]}
    >
      <Text style={[s.rowText, on && (strike ? { color: color.mid, textDecorationLine: 'line-through' } : { fontWeight: '600' })]}>{label}</Text>
      {detail ? <Text style={s.rowDetail} numberOfLines={2}>{detail}</Text> : null}
      <View style={[s.tick, on && s.tickOn]}>{on ? <Ionicons name="checkmark" size={17} color={color.white} /> : null}</View>
    </Pressable>
  );
}

export function Picture({ recipe, small }: { recipe: Recipe; small?: boolean }) {
  if (!recipe.image) return <Bowl recipe={recipe} />;
  // TheMealDB serves a much lighter copy for small pictures at /small.
  const uri = small && recipe.image.startsWith('http') ? `${recipe.image}/small` : recipe.image;
  return <Image source={{ uri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" accessibilityIgnoresInvertColors />;
}

const GRAMS = [['protein', 'Protein'], ['carbs', 'Carbs'], ['fat', 'Fat']] as const;

/** Calories and grams, over a bar showing where the calories come from. */
export function MacroLine({ macros, large }: { macros?: Macros; large?: boolean }) {
  if (!macros) return <Text style={s.note}>Not enough information to estimate macros</Text>;
  return (
    <View style={{ gap: large ? 14 : 8 }}>
      <View style={s.macros}>
        <View>
          <Text style={large ? s.bigNum : s.num}>{macros.kcal}</Text>
          <Text style={s.label}>Calories</Text>
        </View>
        {GRAMS.map(([key, label]) => (
          <View key={key}>
            <Text style={large ? s.bigNum : s.num}>{macros[key]}g</Text>
            <View style={s.labelRow}>
              <View style={[s.dot, { backgroundColor: macroColor[key] }]} />
              <Text style={s.label}>{label}</Text>
            </View>
          </View>
        ))}
      </View>
      <View style={[s.bar, large && { height: 10 }]}>
        {GRAMS.map(([key]) => (
          <View key={key} style={{ flex: macros[key] * (key === 'fat' ? 9 : 4), backgroundColor: macroColor[key] }} />
        ))}
      </View>
    </View>
  );
}

const list = (items: string[]) => (items.length > 3 ? `${items.slice(0, 3).join(', ')} and ${items.length - 3} more` : items.join(', '));

function Need({ match, count }: { match: Match; count?: string }) {
  const { missing, missingTools } = match;
  if (!missing.length && !missingTools.length) return <Text style={[s.need, { color: color.ink, fontWeight: '700' }]}>You have everything</Text>;
  return (
    <View>
      {count ? <Text style={[s.need, { color: color.ink, fontWeight: '700' }]}>{count}</Text> : null}
      {missing.length ? <Text style={s.need} numberOfLines={2}>Need {list(missing)}</Text> : null}
      {missingTools.length ? <Text style={s.need} numberOfLines={2}>Missing tools: {list(missingTools).toLowerCase()}</Text> : null}
    </View>
  );
}

type CardProps = { match: Match; kitchenReady: boolean; onPress: () => void };

/** Big photo card for browsing. */
export function RecipeCard({ match, kitchenReady, onPress }: CardProps) {
  const { recipe, macros } = match;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.card, pressed && { opacity: 0.8 }]}>
      <View style={s.cardPhoto}><Picture recipe={recipe} /></View>
      <Text style={s.cardTitle} numberOfLines={2}>{recipe.title}</Text>
      <MacroLine macros={macros} />
      <Text style={s.note}>{recipe.ingredients.length} {recipe.ingredients.length === 1 ? 'ingredient' : 'ingredients'}, {recipe.tools.length} {recipe.tools.length === 1 ? 'tool' : 'tools'}</Text>
      {kitchenReady ? <Need match={match} /> : null}
    </Pressable>
  );
}

/** One line per recipe, for comparing results. */
export function RecipeRow({ match, kitchenReady, count, onPress }: CardProps & { count?: string }) {
  const { recipe, macros } = match;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.result, pressed && { opacity: 0.8 }]}>
      <View style={s.resultPhoto}><Picture recipe={recipe} small /></View>
      <View style={{ flex: 1, minWidth: 0, gap: 7 }}>
        <Text style={s.resultTitle} numberOfLines={2}>{recipe.title}</Text>
        <MacroLine macros={macros} />
        {kitchenReady || count ? <Need match={match} count={count} /> : null}
      </View>
    </Pressable>
  );
}

export const s = StyleSheet.create({
  header: { backgroundColor: color.ink, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 18, gap: 14 },
  h1: { fontFamily: display, fontSize: 38, lineHeight: 42, color: color.white },
  h2: { fontFamily: display, fontSize: 23, lineHeight: 28, color: color.ink },
  body: { fontSize: 17, lineHeight: 25, color: color.ink },
  note: { fontSize: 15, lineHeight: 21, color: color.soft },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: color.white, borderRadius: 14, paddingHorizontal: 14, minHeight: 48 },
  searchInput: { flex: 1, minWidth: 0, fontSize: 17, color: color.ink, paddingVertical: 10 },
  segments: { flexDirection: 'row', backgroundColor: color.mist, borderRadius: 14, padding: 4 },
  segment: { flex: 1, minHeight: 44, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  segmentText: { fontSize: 16, color: color.ink },
  button: { flexDirection: 'row', gap: 8, minHeight: 50, borderRadius: 14, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  buttonText: { fontSize: 17, fontWeight: '700', color: color.white },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 54, paddingHorizontal: 20, paddingVertical: 8, borderBottomWidth: 1, borderColor: color.line },
  rowText: { flex: 1, fontSize: 17, lineHeight: 22, color: color.ink },
  rowDetail: { maxWidth: '45%', fontSize: 15, lineHeight: 20, color: color.soft, textAlign: 'right' },
  tick: { width: 28, height: 28, borderRadius: 9, borderWidth: 2, borderColor: color.mid, alignItems: 'center', justifyContent: 'center' },
  tickOn: { backgroundColor: color.ink, borderColor: color.ink },
  macros: { flexDirection: 'row', justifyContent: 'space-between' },
  num: { fontFamily: display, fontSize: 18, lineHeight: 22, color: color.ink },
  bigNum: { fontFamily: display, fontSize: 30, lineHeight: 34, color: color.ink },
  label: { fontSize: 13, lineHeight: 17, color: color.soft },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  bar: { flexDirection: 'row', height: 6, borderRadius: 5, overflow: 'hidden', gap: 2 },
  card: { gap: 10, paddingBottom: 30 },
  cardPhoto: { height: 220, borderRadius: 22, overflow: 'hidden', backgroundColor: color.mist },
  cardTitle: { fontFamily: display, fontSize: 24, lineHeight: 28, color: color.ink, marginTop: 4 },
  need: { fontSize: 15, lineHeight: 21, color: color.soft },
  result: { flexDirection: 'row', gap: 14, paddingVertical: 16, borderBottomWidth: 1, borderColor: color.line },
  resultPhoto: { width: 96, height: 112, borderRadius: 16, overflow: 'hidden', backgroundColor: color.mist },
  resultTitle: { fontFamily: display, fontSize: 19, lineHeight: 23, color: color.ink },
});
