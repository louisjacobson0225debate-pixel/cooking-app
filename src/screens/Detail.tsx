import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { addDays, dayKey, dayName, shortDate, weekFrom } from '../lib/dates.ts';
import { ownedTool, type Match } from '../lib/match.ts';
import { useStore } from '../store.tsx';
import { Button, cap, CheckRow, MacroLine, Picture, s } from '../ui/parts.tsx';
import { useSheetTop } from '../ui/sheet.ts';
import { CookMode } from './CookMode.tsx';
import { color, display } from '../ui/theme.ts';

/**
 * MacroFactor has no public API, but it can import a recipe from a web link,
 * so we hand over the link to the original recipe.
 */
function MacroFactor({ link }: { link?: string }) {
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no');
  if (!link) return <Text style={s.body}>This built-in recipe has no web link, so add it in MacroFactor by hand using the numbers above.</Text>;
  const copy = async () => {
    try {
      setCopied((await Clipboard.setStringAsync(link)) ? 'yes' : 'failed');
    } catch {
      setCopied('failed');
    }
  };
  return (
    <View style={{ gap: 12 }}>
      <Button label={copied === 'yes' ? 'Link copied' : 'Copy link for MacroFactor'} icon={copied === 'yes' ? 'checkmark' : 'copy-outline'} onPress={copy} />
      {copied === 'failed' ? <Text style={s.body} selectable>Couldn't copy it. The link is {link}</Text> : null}
      <Text style={s.note}>In MacroFactor, create a new custom recipe, tap Import from Link and paste. MacroFactor works out its own macros, so they may differ from the ones here.</Text>
    </View>
  );
}

/** Pick a day for this recipe, over the coming week. */
function AddToPlan({ recipeId }: { recipeId: string }) {
  const { plan, planMeal, unplanMeal } = useStore();
  const today = dayKey(new Date());
  return (
    <View style={d.days}>
      {weekFrom(today).map((day) => {
        const planned = plan.find((p) => p.day === day && p.recipeId === recipeId);
        return (
          <CheckRow
            key={day}
            label={dayName(day, today)}
            detail={shortDate(day)}
            on={!!planned}
            onPress={() => (planned ? unplanMeal(planned.id) : planMeal(day, recipeId))}
          />
        );
      })}
    </View>
  );
}

export function Detail({ match, close }: { match: Match; close: () => void }) {
  const { recipe, macros } = match;
  const { have, haveTools, toggleIngredient, toggleTool, servings, setServings, favorites, toggleFavorite, shopFor, groceries, cooked, plan } = useStore();
  const sheetTop = useSheetTop();
  const [cooking, setCooking] = useState(false);
  const [planning, setPlanning] = useState(false);
  const saved = favorites.includes(recipe.id);
  const times = cooked[recipe.id] ?? [];
  const listed = match.missing.every((m) => groceries.some((g) => g.name === m && g.uses.some((u) => u.recipe === recipe.title)));
  const today = dayKey(new Date());
  const plannedCount = plan.filter((p) => p.recipeId === recipe.id && p.day >= today && p.day < addDays(today, 7)).length;
  const count = servings[recipe.id] ?? recipe.servings;
  const online = recipe.source === 'themealdb';
  const source = recipe.link && /^https?:\/\//.test(recipe.link) ? recipe.link : undefined;
  const link = source ?? (online ? `https://www.themealdb.com/meal/${recipe.id.replace('mealdb-', '')}` : undefined);
  const about = [recipe.area, recipe.category, recipe.minutes && `${recipe.minutes} minutes`].filter(Boolean).join(', ');

  if (cooking) return <CookMode recipe={recipe} close={() => setCooking(false)} />;

  return (
    <View style={{ flex: 1, backgroundColor: color.white }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 60 }}>
        <View style={d.photo}><Picture recipe={recipe} /></View>
        <View style={d.sheet}>
          <View style={{ gap: 6 }}>
            <Text style={d.title} accessibilityRole="header">{recipe.title}</Text>
            <Text style={s.note}>{about}</Text>
            {times.length ? <Text style={s.note}>Cooked {times.length === 1 ? 'once' : `${times.length} times`}, last on {shortDate(times[times.length - 1])}</Text> : null}
          </View>
          <MacroLine macros={macros} large />
          <View style={{ gap: 10 }}>
            <Button label="Start cooking" icon="play" onPress={() => setCooking(true)} />
            <Button quiet label={plannedCount ? `Planned ${plannedCount === 1 ? 'once' : `${plannedCount} times`} this week` : 'Add to plan'} icon={planning ? 'chevron-up' : 'calendar-outline'} onPress={() => setPlanning(!planning)} />
            {planning ? <AddToPlan recipeId={recipe.id} /> : null}
            {match.missing.length ? (
              <Button quiet label={listed ? 'On your grocery list' : `Add ${match.missing.length} missing to groceries`} icon={listed ? 'checkmark' : 'cart-outline'} onPress={() => shopFor([recipe])} />
            ) : null}
          </View>
          <View style={d.servings}>
            <Text style={[s.body, { flex: 1 }]}>Makes {count} {count === 1 ? 'serving' : 'servings'}</Text>
            <Pressable style={d.step} disabled={count <= 1} onPress={() => setServings(recipe.id, count - 1)} accessibilityRole="button" accessibilityLabel="Fewer servings">
              <Ionicons name="remove" size={22} color={count <= 1 ? '#B9C5BC' : color.ink} />
            </Pressable>
            <Pressable style={d.step} disabled={count >= 24} onPress={() => setServings(recipe.id, count + 1)} accessibilityRole="button" accessibilityLabel="More servings">
              <Ionicons name="add" size={22} color={color.ink} />
            </Pressable>
          </View>
          <Text style={s.note}>
            Macros are estimates for one serving, worked out from the ingredient amounts.
            {recipe.servingsKnown ? '' : " This recipe doesn't say how many it serves, so set it above."}
            {recipe.coverage < 1 && macros ? ' Some ingredients could not be counted.' : ''}
          </Text>
        </View>

        <View style={d.heading}>
          <Text style={s.h2} accessibilityRole="header">Ingredients</Text>
          <Text style={s.note}>Tick what you have.</Text>
        </View>
        {recipe.ingredients.map((i, n) => (
          <CheckRow
            key={n}
            label={cap(i.name)}
            detail={i.measure}
            on={i.pantry === 'water' || have.has(i.pantry)}
            onPress={i.pantry === 'water' ? undefined : () => toggleIngredient(i.pantry)}
          />
        ))}

        <View style={d.heading}>
          <Text style={s.h2} accessibilityRole="header">Kitchen tools</Text>
          {online ? <Text style={s.note}>Worked out from the steps, so check them before you start.</Text> : null}
          {recipe.tools.length === 0 ? <Text style={s.body}>No special tools found.</Text> : null}
        </View>
        {recipe.tools.map((t) => {
          const using = ownedTool(t, haveTools);
          return <CheckRow key={t} label={t} on={!!using} detail={using && using !== t ? `Use your ${using.toLowerCase()}` : undefined} onPress={() => toggleTool(t)} />;
        })}

        <View style={[d.heading, { gap: 18 }]}>
          <Text style={s.h2} accessibilityRole="header">Steps</Text>
          {recipe.steps.map((step, n) => (
            <View key={n} style={{ flexDirection: 'row', gap: 14 }}>
              <Text style={d.num}>{n + 1}</Text>
              <Text style={[s.body, { flex: 1 }]}>{step}</Text>
            </View>
          ))}
        </View>

        <View style={[d.heading, { gap: 14 }]}>
          <Text style={s.h2} accessibilityRole="header">Log it in MacroFactor</Text>
          <MacroFactor link={link} />
        </View>

        {online ? (
          <View style={d.heading}>
            <Text style={s.note}>Recipe from TheMealDB</Text>
            {recipe.video && /^https:\/\/(www\.)?youtu/.test(recipe.video) ? <Text style={[s.body, d.link]} accessibilityRole="link" onPress={() => Linking.openURL(recipe.video!)}>Watch the video</Text> : null}
            {link ? <Text style={[s.body, d.link]} accessibilityRole="link" onPress={() => Linking.openURL(link)}>Open the original recipe</Text> : null}
          </View>
        ) : null}
      </ScrollView>
      <View style={[d.top, { top: 16 + sheetTop }]}>
        <Pressable onPress={() => toggleFavorite(recipe.id)} style={d.round} accessibilityRole="button" aria-selected={saved} accessibilityLabel={saved ? 'Remove from saved' : 'Save recipe'}>
          <Ionicons name={saved ? 'heart' : 'heart-outline'} size={23} color={color.white} />
        </Pressable>
        <Pressable onPress={close} style={d.round} accessibilityRole="button" accessibilityLabel="Close recipe">
          <Ionicons name="close" size={24} color={color.white} />
        </Pressable>
      </View>
    </View>
  );
}

const d = StyleSheet.create({
  photo: { height: 330, backgroundColor: color.mist },
  sheet: { marginTop: -28, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: color.white, paddingHorizontal: 20, paddingTop: 24, gap: 18 },
  top: { position: 'absolute', right: 16, flexDirection: 'row', gap: 10 },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center' },
  days: { marginHorizontal: -20, borderTopWidth: 1, borderColor: color.line },
  title: { fontFamily: display, fontSize: 32, lineHeight: 36, color: color.ink },
  servings: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  step: { width: 44, height: 44, borderRadius: 14, backgroundColor: color.mist, alignItems: 'center', justifyContent: 'center' },
  heading: { paddingHorizontal: 20, paddingTop: 34, paddingBottom: 8, gap: 2 },
  num: { width: 26, fontFamily: display, fontSize: 24, lineHeight: 27, color: color.ink },
  link: { textDecorationLine: 'underline', paddingVertical: 10 },
});
