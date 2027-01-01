import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, type ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';
import type { Match } from '../lib/match.ts';
import { useNav } from '../nav.tsx';
import { useStore } from '../store.tsx';
import type { Macros, Recipe } from '../types.ts';
import { Bowl } from './Bowl.tsx';
import { color, display, macroColor } from './theme.ts';

export type Icon = keyof typeof Ionicons.glyphMap;

export const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Room at the end of a tab so the floating bar never covers anything. */
export const BAR_SPACE = 120;

export function RoundButton({ icon, label, onPress, on, tint }: { icon: Icon; label: string; onPress: () => void; on?: boolean; tint?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} aria-selected={on} style={({ pressed }) => [s.round, pressed && s.pressed]}>
      <Ionicons name={icon} size={22} color={tint ?? color.text} />
    </Pressable>
  );
}

/** Top of a screen that opens over the tabs. */
export function TopBar({ title, right }: { title?: string; right?: ReactNode }) {
  const { back } = useNav();
  return (
    <View style={s.topBar}>
      <RoundButton icon="chevron-back" label="Back" onPress={back} />
      <Text style={s.topTitle} numberOfLines={1} accessibilityRole="header">{title}</Text>
      {right ?? <View style={{ width: 46 }} />}
    </View>
  );
}

export function SearchBox({ onClear, icon = 'search', ref, ...input }: TextInputProps & { ref?: React.Ref<TextInputInstance>; onClear: () => void; icon?: Icon }) {
  return (
    <View style={s.search}>
      <Ionicons name={icon} size={20} color={color.soft} />
      <TextInput
        ref={ref}
        placeholderTextColor={color.soft}
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel={input.placeholder}
        keyboardAppearance="dark"
        {...input}
        style={s.searchInput}
      />
      {input.value ? (
        <Pressable onPress={onClear} hitSlop={12} accessibilityRole="button" accessibilityLabel="Clear">
          <Ionicons name="close-circle" size={20} color={color.soft} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** A row of choices where one is picked. */
export function Segments<T extends string | number>({ options, value, onChange }: { options: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={s.segments} accessibilityRole="tablist">
      {options.map(([id, label]) => (
        <Pressable key={id} onPress={() => onChange(id)} accessibilityRole="tab" aria-selected={id === value} style={[s.segment, id === value && { backgroundColor: color.text }]}>
          <Text style={[s.segmentText, id === value && { color: color.black, fontWeight: '700' }]} numberOfLines={1}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Words along the top with a line under the one that is open. Scrolls sideways. */
export function Tabs<T extends string>({ options, value, onChange }: { options: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.tabs} contentContainerStyle={{ paddingHorizontal: 20, gap: 24 }} accessibilityRole="tablist">
      {options.map(([id, label]) => (
        <Pressable key={id} onPress={() => onChange(id)} accessibilityRole="tab" aria-selected={id === value} style={[s.tab, id === value && { borderColor: color.text }]}>
          <Text style={[s.tabText, id === value && { color: color.text }]}>{label}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export function Chip({ label, icon, bg = color.raised, ink = color.text, on, onPress, say }: { label: string; icon?: Icon; bg?: string; ink?: string; on?: boolean; onPress: () => void; say?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" aria-pressed={on} accessibilityLabel={say} style={({ pressed }) => [s.chip, { backgroundColor: bg }, pressed && s.pressed]}>
      <Text style={[s.chipText, { color: ink }]}>{label}</Text>
      {icon ? <Ionicons name={icon} size={16} color={ink} /> : null}
    </Pressable>
  );
}

/** `quiet` is the grey version, for the second choice beside a main button. */
export function Button({ label, icon, quiet, disabled, onPress }: { label: string; icon?: Icon; quiet?: boolean; disabled?: boolean; onPress: () => void }) {
  const ink = quiet ? color.text : color.black;
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" style={({ pressed }) => [s.button, quiet && { backgroundColor: color.raised }, pressed && s.pressed, disabled && { opacity: 0.4 }]}>
      {icon ? <Ionicons name={icon} size={20} color={ink} /> : null}
      <Text style={[s.buttonText, { color: ink }]}>{label}</Text>
    </Pressable>
  );
}

/** The web version needs its own thumb colour or it turns teal. */
export function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (on: boolean) => void }) {
  const web = { activeThumbColor: '#FFFFFF' } as object;
  return <Switch value={value} onValueChange={onChange} trackColor={{ true: '#6BA02B', false: '#4A4A4A' }} thumbColor="#FFFFFF" accessibilityLabel={label} {...web} />;
}

/** One line of a checklist: tick, name, then detail. */
export function CheckRow({ label, detail, on, strike, onPress, right }: { label: string; detail?: string; on: boolean; strike?: boolean; onPress?: () => void; right?: ReactNode }) {
  return (
    <View style={s.row}>
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole="checkbox"
        aria-checked={on}
        accessibilityLabel={detail ? `${label}, ${detail}` : label}
        style={({ pressed }) => [s.rowMain, pressed && s.pressed]}
      >
        <View style={[s.tick, on && s.tickOn]}>{on ? <Ionicons name="checkmark" size={16} color={color.black} /> : null}</View>
        <Text style={[s.rowText, on && strike && { color: color.faint, textDecorationLine: 'line-through' }]}>{label}</Text>
        {detail ? <Text style={s.rowDetail} numberOfLines={2}>{detail}</Text> : null}
      </Pressable>
      {right}
    </View>
  );
}

/** A teal card that explains a screen. Stays closed once closed. */
export function Tip({ id, title, children }: { id: string; title: string; children: string }) {
  const { tipsClosed, closeTip } = useStore();
  if (tipsClosed.includes(id)) return null;
  return (
    <View style={s.tip}>
      <View style={s.tipTop}>
        <Ionicons name="bulb-outline" size={18} color={color.tipText} />
        <Text style={s.tipLabel}>Tip</Text>
        <Pressable onPress={() => closeTip(id)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Close tip" style={s.tipClose}>
          <Ionicons name="close" size={18} color="#C9D6D8" />
        </Pressable>
      </View>
      <Text style={s.h2}>{title}</Text>
      <Text style={[s.note, { color: '#B9CACD', fontSize: 16, lineHeight: 23 }]}>{children}</Text>
    </View>
  );
}

export function Heading({ title, action, onAction, note }: { title: string; action?: string; onAction?: () => void; note?: string }) {
  return (
    <View style={s.heading}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={s.h2} accessibilityRole="header">{title}</Text>
        {note ? <Text style={s.note}>{note}</Text> : null}
      </View>
      {action ? (
        <Pressable onPress={onAction} hitSlop={12} accessibilityRole="button" accessibilityLabel={`${action}, ${title}`}>
          <Text style={s.action}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Empty({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <View style={s.empty}>
      <Text style={[s.h2, { textAlign: 'center' }]}>{title}</Text>
      <Text style={[s.note, { textAlign: 'center' }]}>{text}</Text>
      {children ? <View style={{ marginTop: 10, alignSelf: 'stretch', gap: 10 }}>{children}</View> : null}
    </View>
  );
}

export function Picture({ recipe, small }: { recipe: Recipe; small?: boolean }) {
  // Pictures on other sites can move or refuse to load, so fall back to the drawing.
  const [broken, setBroken] = useState('');
  if (!recipe.image || broken === recipe.image) return <Bowl recipe={recipe} />;
  // TheMealDB serves a much lighter copy for small pictures at /small.
  const uri = small && recipe.source === 'themealdb' && recipe.image.startsWith('http') ? `${recipe.image}/small` : recipe.image;
  return <Image source={{ uri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" accessibilityIgnoresInvertColors onError={() => setBroken(recipe.image!)} />;
}

const GRAMS = [['protein', 'Protein'], ['carbs', 'Carbs'], ['fat', 'Fat']] as const;

/** Calories and grams, over a bar showing where the calories come from. */
export function MacroLine({ macros }: { macros?: Macros }) {
  if (!macros) return <Text style={s.note}>Not enough information to estimate macros</Text>;
  return (
    <View style={s.macroCard}>
      <View style={s.macros}>
        <View>
          <Text style={s.bigNum}>{macros.kcal}</Text>
          <Text style={s.label}>Calories</Text>
        </View>
        {GRAMS.map(([key, label]) => (
          <View key={key}>
            <Text style={s.bigNum}>{macros[key]}g</Text>
            <View style={s.labelRow}>
              <View style={[s.dot, { backgroundColor: macroColor[key] }]} />
              <Text style={s.label}>{label}</Text>
            </View>
          </View>
        ))}
      </View>
      <View style={s.bar}>
        {GRAMS.map(([key]) => (
          <View key={key} style={{ flex: macros[key] * (key === 'fat' ? 9 : 4), backgroundColor: macroColor[key] }} />
        ))}
      </View>
    </View>
  );
}

const macroText = (m?: Macros) => (m ? `${m.kcal} cal, ${m.protein}g protein` : 'Macros unknown');

const needs = ({ missing }: Match) => (missing.length ? `Need ${missing.slice(0, 2).join(', ')}${missing.length > 2 ? ` and ${missing.length - 2} more` : ''}` : 'You have everything');

/** Photo card for two-column grids and sideways rows. */
export function RecipeCard({ match, width }: { match: Match; width?: number }) {
  const { open } = useNav();
  const { kitchenReady, favorites, toggleFavorite } = useStore();
  const { recipe, macros } = match;
  const saved = favorites.includes(recipe.id);
  return (
    <View style={width ? { width } : { flex: 1, maxWidth: '50%' }}>
      <Pressable onPress={() => open({ name: 'recipe', id: recipe.id })} accessibilityRole="button" style={({ pressed }) => [{ gap: 3 }, pressed && s.pressed]}>
        <View style={s.cardPhoto}><Picture recipe={recipe} /></View>
        <Text style={s.cardTitle} numberOfLines={2}>{recipe.title}</Text>
        <Text style={s.cardNote}>{macroText(macros)}</Text>
        <Text style={[s.cardNote, kitchenReady && !match.missing.length && { color: '#C8F08F' }]} numberOfLines={2}>
          {kitchenReady ? needs(match) : plural(recipe.ingredients.length, 'ingredient')}
        </Text>
      </Pressable>
      <Pressable onPress={() => toggleFavorite(recipe.id)} style={s.heart} hitSlop={6} accessibilityRole="button" aria-pressed={saved} accessibilityLabel={saved ? `Remove ${recipe.title} from favorites` : `Add ${recipe.title} to favorites`}>
        <Ionicons name={saved ? 'heart' : 'heart-outline'} size={19} color={color.text} />
      </Pressable>
    </View>
  );
}

/** One line per recipe, for short lists. */
export function RecipeRow({ match, onPress, right }: { match: Match; onPress?: () => void; right?: ReactNode }) {
  const { open } = useNav();
  const { kitchenReady } = useStore();
  const { recipe, macros } = match;
  return (
    <View style={s.result}>
      <Pressable onPress={onPress ?? (() => open({ name: 'recipe', id: recipe.id }))} accessibilityRole="button" style={({ pressed }) => [s.resultMain, pressed && s.pressed]}>
        <View style={s.resultPhoto}><Picture recipe={recipe} small /></View>
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Text style={s.resultTitle} numberOfLines={2}>{recipe.title}</Text>
          <Text style={s.cardNote}>{macroText(macros)}</Text>
          {kitchenReady ? <Text style={s.cardNote} numberOfLines={1}>{needs(match)}</Text> : null}
        </View>
      </Pressable>
      {right}
    </View>
  );
}

/** Recipes in a row that scrolls sideways. */
export function Rail({ matches }: { matches: Match[] }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>
      {matches.map((m) => <RecipeCard key={m.recipe.id} match={m} width={168} />)}
    </ScrollView>
  );
}

export const s = StyleSheet.create({
  pressed: { opacity: 0.65 },
  round: { width: 46, height: 46, borderRadius: 23, backgroundColor: color.raised, alignItems: 'center', justifyContent: 'center' },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 10 },
  topTitle: { flex: 1, textAlign: 'center', fontFamily: display, fontSize: 21, color: color.text },
  h1: { fontFamily: display, fontSize: 34, lineHeight: 38, color: color.text },
  h2: { fontFamily: display, fontSize: 23, lineHeight: 28, color: color.text },
  heading: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, paddingHorizontal: 20, paddingTop: 30, paddingBottom: 14 },
  action: { fontSize: 16, fontWeight: '600', color: color.soft, paddingVertical: 4 },
  body: { fontSize: 17, lineHeight: 25, color: color.text },
  note: { fontSize: 15, lineHeight: 21, color: color.soft },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: color.raised, borderRadius: 24, paddingHorizontal: 16, minHeight: 48 },
  searchInput: { flex: 1, minWidth: 0, fontSize: 17, color: color.text, paddingVertical: 10 },
  segments: { flexDirection: 'row', backgroundColor: color.raised, borderRadius: 23, padding: 4 },
  segment: { flex: 1, minHeight: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  segmentText: { fontSize: 15, fontWeight: '600', color: color.soft },
  tabs: { flexGrow: 0, flexShrink: 0, borderBottomWidth: 1, borderColor: color.line },
  tab: { minHeight: 46, justifyContent: 'center', borderBottomWidth: 2, borderColor: 'transparent' },
  tabText: { fontSize: 17, fontWeight: '600', color: color.faint },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 40, borderRadius: 20, paddingHorizontal: 15 },
  chipText: { fontSize: 16, fontWeight: '500' },
  button: { flexDirection: 'row', gap: 8, minHeight: 52, borderRadius: 26, backgroundColor: color.text, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  buttonText: { fontSize: 17, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: color.line, marginHorizontal: 20 },
  rowMain: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 54, paddingVertical: 8 },
  rowText: { flex: 1, fontSize: 17, lineHeight: 22, color: color.text },
  rowDetail: { maxWidth: '42%', fontSize: 15, lineHeight: 20, color: color.soft, textAlign: 'right' },
  tick: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: '#5E5E5E', alignItems: 'center', justifyContent: 'center' },
  tickOn: { backgroundColor: '#C8F08F', borderColor: '#C8F08F' },
  tip: { gap: 4, backgroundColor: color.tip, borderRadius: 18, padding: 16, marginHorizontal: 20, marginTop: 20 },
  tipTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tipLabel: { flex: 1, fontSize: 16, fontWeight: '600', color: color.tipText },
  tipClose: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#2A4349', alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', gap: 8, paddingHorizontal: 32, paddingVertical: 48 },
  macroCard: { backgroundColor: color.card, borderRadius: 20, padding: 18, gap: 14 },
  macros: { flexDirection: 'row', justifyContent: 'space-between' },
  bigNum: { fontFamily: display, fontSize: 26, lineHeight: 30, color: color.text },
  label: { fontSize: 14, lineHeight: 18, color: color.soft },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  bar: { flexDirection: 'row', height: 8, borderRadius: 4, overflow: 'hidden', gap: 2 },
  grid: { gap: 14, paddingHorizontal: 20 },
  cardPhoto: { width: '100%', aspectRatio: 1, borderRadius: 20, overflow: 'hidden', backgroundColor: color.card, marginBottom: 7 },
  cardTitle: { fontFamily: display, fontSize: 18, lineHeight: 22, color: color.text },
  cardNote: { fontSize: 14, lineHeight: 19, color: color.soft },
  heart: { position: 'absolute', top: 8, right: 8, width: 36, height: 36, borderRadius: 18, backgroundColor: '#0A0A0AB8', alignItems: 'center', justifyContent: 'center' },
  result: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20 },
  resultMain: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 9 },
  resultPhoto: { width: 68, height: 68, borderRadius: 14, overflow: 'hidden', backgroundColor: color.card },
  resultTitle: { fontFamily: display, fontSize: 18, lineHeight: 22, color: color.text },
  input: { fontSize: 17, lineHeight: 24, color: color.text, backgroundColor: color.raised, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 13 },
  // The floating bar at the bottom of a screen that opens over the tabs.
  foot: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 14, borderTopWidth: 1, borderColor: color.line, backgroundColor: color.bg, gap: 10 },
});
