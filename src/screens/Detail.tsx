import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { addDays, dayKey, dayName, shortDate, weekFrom } from '../lib/dates.ts';
import { FRAMEWORK_BY_ID } from '../data/frameworks.ts';
import { LESSONS } from '../data/lessons.ts';
import { ownedTool } from '../lib/match.ts';
import { familyOf } from '../lib/nutrition.ts';
import { useNav } from '../nav.tsx';
import { useStore } from '../store.tsx';
import { Button, cap, CheckRow, Chip, Heading, MacroLine, Picture, RoundButton, s, TopBar } from '../ui/parts.tsx';
import { color, display } from '../ui/theme.ts';

/**
 * MacroFactor has no public API, but it can import a recipe from a web link,
 * so we hand over the link to the original recipe.
 */
function MacroFactor({ link }: { link?: string }) {
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no');
  if (!link) return <Text style={s.body}>This recipe has no web link, so add it in MacroFactor by hand using the numbers above.</Text>;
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
  const { plan, planMeals, unplanMeal } = useStore();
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
            onPress={() => (planned ? unplanMeal(planned.id) : planMeals([{ day, recipeId }]))}
          />
        );
      })}
    </View>
  );
}

export function Detail({ id }: { id: string }) {
  const store = useStore();
  const { open, back } = useNav();
  const [planning, setPlanning] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const match = store.byId.get(id);
  if (!match) return <TopBar title="Recipe not found" />;

  const { have, haveTools, ingredients, toggleFood, toggleTool, servings, setServings, favorites, toggleFavorite, shopFor, groceries, cooked, plan, folders } = store;
  const { recipe, macros } = match;
  const saved = favorites.includes(id);
  const filed = folders.some((f) => f.recipeIds.includes(id));
  const times = cooked[id] ?? [];
  const listed = match.missing.every((m) => groceries.some((g) => g.name === m && g.uses.some((u) => u.recipe === recipe.title)));
  const today = dayKey(new Date());
  const plannedCount = plan.filter((p) => p.recipeId === id && p.day >= today && p.day < addDays(today, 7)).length;
  const count = servings[id] ?? recipe.servings;
  const online = recipe.source === 'themealdb';
  const own = recipe.source === 'mine' || recipe.source === 'variation';
  const source = recipe.link && /^https?:\/\//.test(recipe.link) ? recipe.link : undefined;
  const link = source ?? (online ? `https://www.themealdb.com/meal/${id.replace('mealdb-', '')}` : undefined);
  const about = [recipe.area, recipe.category, recipe.minutes && `${recipe.minutes} minutes`].filter(Boolean).join(', ');
  const steps = recipe.steps.join(' ');
  const lessons = LESSONS.filter((l) => l.section === 'technique' && l.recipes?.test(steps)).slice(0, 8);
  const framework = recipe.framework ? FRAMEWORK_BY_ID.get(recipe.framework) : undefined;

  return (
    <View style={{ flex: 1 }}>
      <View style={d.top}>
        <RoundButton icon="chevron-back" label="Back" onPress={back} />
        <View style={{ flex: 1 }} />
        <RoundButton icon={filed ? 'folder' : 'folder-outline'} label="Add to folder" onPress={() => open({ name: 'folders', recipeId: id })} />
        <RoundButton icon={saved ? 'heart' : 'heart-outline'} on={saved} label={saved ? 'Remove from favorites' : 'Add to favorites'} onPress={() => toggleFavorite(id)} />
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 50 }}>
        <View style={d.photo}><Picture recipe={recipe} /></View>
        <View style={{ paddingHorizontal: 20, paddingTop: 20, gap: 18 }}>
          <View style={{ gap: 4 }}>
            <Text style={s.h1} accessibilityRole="header">{recipe.title}</Text>
            <Text style={s.note}>{about}</Text>
            {times.length ? <Text style={s.note}>Cooked {times.length === 1 ? 'once' : `${times.length} times`}, last on {shortDate(times[times.length - 1])}</Text> : null}
          </View>
          <MacroLine macros={macros} />
          <View style={{ gap: 10 }}>
            <Button label="Start cooking" icon="play" onPress={() => open({ name: 'cook', id })} />
            <Button quiet label={plannedCount ? `Planned ${plannedCount === 1 ? 'once' : `${plannedCount} times`} this week` : 'Add to planner'} icon={planning ? 'chevron-up' : 'calendar-outline'} onPress={() => setPlanning(!planning)} />
            {planning ? <AddToPlan recipeId={id} /> : null}
            {match.missing.length ? (
              <Button quiet label={listed ? 'On your grocery list' : `Add ${match.missing.length} missing to groceries`} icon={listed ? 'checkmark' : 'basket-outline'} onPress={() => shopFor([recipe])} />
            ) : null}
          </View>
          <View style={d.servings}>
            <Text style={[s.body, { flex: 1 }]}>Makes {count} {count === 1 ? 'serving' : 'servings'}</Text>
            <RoundButton icon="remove" label="Fewer servings" tint={count <= 1 ? '#5E5E5E' : undefined} onPress={() => { if (count > 1) setServings(id, count - 1); }} />
            <RoundButton icon="add" label="More servings" tint={count >= 24 ? '#5E5E5E' : undefined} onPress={() => { if (count < 24) setServings(id, count + 1); }} />
          </View>
          <Text style={s.note}>
            Macros are estimates for one serving, worked out from the ingredient amounts.
            {recipe.servingsKnown ? '' : " This recipe doesn't say how many it serves, so set it above."}
            {recipe.coverage < 1 && macros ? ' Some ingredients could not be counted.' : ''}
          </Text>
        </View>

        <Heading title="Ingredients" note="Tick what you have." />
        {recipe.ingredients.map((i, n) => {
          const got = i.family === 'water' || have.has(i.family);
          // Red onions will do when the recipe says white, but say so.
          const standIn = got && i.family !== 'water' && !ingredients.includes(i.item) ? ingredients.find((x) => familyOf(x) === i.family) : undefined;
          return (
            <CheckRow
              key={n}
              label={cap(i.name)}
              detail={standIn && standIn !== i.family ? `${i.measure ? `${i.measure}, ` : ''}use your ${standIn}` : i.measure}
              on={got}
              onPress={i.family === 'water' ? undefined : () => toggleFood(i.item, i.family)}
            />
          );
        })}

        <Heading title="Kitchen tools" note={recipe.tools.length === 0 ? 'No special tools found.' : online ? 'Worked out from the steps, so check them before you start.' : undefined} />
        {recipe.tools.map((t) => {
          const using = ownedTool(t, haveTools);
          return <CheckRow key={t} label={t} on={!!using} detail={using && using !== t ? `Use your ${using.toLowerCase()}` : undefined} onPress={() => toggleTool(t)} />;
        })}

        <Heading title="Steps" />
        <View style={{ paddingHorizontal: 20, gap: 18 }}>
          {recipe.steps.map((step, n) => (
            <View key={n} style={{ flexDirection: 'row', gap: 14 }}>
              <Text style={d.num}>{n + 1}</Text>
              <Text style={[s.body, { flex: 1 }]}>{step}</Text>
            </View>
          ))}
        </View>

        {lessons.length || framework ? (
          <>
            <Heading title="Learn the skills" />
            <View style={[s.chips, { paddingHorizontal: 20 }]}>
              {framework ? <Chip label={`${framework.title} framework`} icon="chevron-forward" onPress={() => open({ name: 'framework', id: framework.id })} /> : null}
              {lessons.map((l) => <Chip key={l.id} label={l.title} icon="chevron-forward" onPress={() => open({ name: 'lesson', id: l.id })} />)}
            </View>
          </>
        ) : null}

        <Heading title="Log it in MacroFactor" />
        <View style={{ paddingHorizontal: 20 }}><MacroFactor link={link} /></View>

        {online ? (
          <View style={{ paddingHorizontal: 20, paddingTop: 28 }}>
            <Text style={s.note}>Recipe from TheMealDB</Text>
            {recipe.video && /^https:\/\/(www\.)?youtu/.test(recipe.video) ? <Text style={[s.body, d.link]} accessibilityRole="link" onPress={() => Linking.openURL(recipe.video!)}>Watch the video</Text> : null}
            {link ? <Text style={[s.body, d.link]} accessibilityRole="link" onPress={() => Linking.openURL(link)}>Open the original recipe</Text> : null}
          </View>
        ) : null}

        {own && link ? (
          <View style={{ paddingHorizontal: 20, paddingTop: 28 }}>
            <Text style={[s.body, d.link]} accessibilityRole="link" onPress={() => Linking.openURL(link)}>{recipe.video ? 'Watch the original video' : `See the original on ${new URL(link).hostname.replace(/^www\./, '')}`}</Text>
          </View>
        ) : null}

        {own ? (
          <View style={{ paddingHorizontal: 20, paddingTop: 34, gap: 10 }}>
            <Button quiet label="Edit recipe" icon="create-outline" onPress={() => open({ name: 'newRecipe', id })} />
            <Button quiet label={deleting ? 'Press again to delete it for good' : 'Delete recipe'} icon="trash-outline" onPress={() => { if (!deleting) return setDeleting(true); back(); store.deleteRecipe(id); }} />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const d = StyleSheet.create({
  top: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingVertical: 10 },
  photo: { height: 320, marginHorizontal: 16, borderRadius: 26, overflow: 'hidden', backgroundColor: color.card },
  days: { marginHorizontal: -20 },
  servings: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  num: { width: 24, fontFamily: display, fontSize: 21, lineHeight: 25, color: '#C8F08F' },
  link: { textDecorationLine: 'underline', paddingVertical: 10 },
});
