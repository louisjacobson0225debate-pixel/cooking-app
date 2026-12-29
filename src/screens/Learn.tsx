import { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { defaultChoices, FRAMEWORK_BY_ID, FRAMEWORKS, toRecipe, type Choices, type Framework } from '../data/frameworks.ts';
import { LESSON_BY_ID, LESSONS, SECTIONS, type Lesson } from '../data/lessons.ts';
import { ITEMS } from '../data/foods.ts';
import { itemName, familyOf } from '../lib/nutrition.ts';
import { buildRecipe, perServing } from '../lib/recipe.ts';
import { useNav } from '../nav.tsx';
import { newId, useStore } from '../store.tsx';
import { BAR_SPACE, Button, Chip, Heading, MacroLine, Picture, Rail, s, Tip, TopBar } from '../ui/parts.tsx';
import { Drawing } from '../ui/Drawing.tsx';
import { color, display, placeTint } from '../ui/theme.ts';

/** Backgrounds for the lesson tiles. Anything not listed is light grey. */
const TILE: Record<string, string> = {
  alcohol: '#DDF7D5', carbohydrate: '#E9DEFB', fat: '#FFF1B8', protein: '#FFE0C2', water: '#CFF3FB',
  salty: '#8FA3C2', sour: '#CFE8B0', sweet: '#F9CBDD', bitter: '#D8D0F7', umami: '#F2D79B',
};
const PILL: Record<string, string> = {
  taste: '#FF6B62', aroma: '#FFD400', texture: '#7DEBFF', sight: '#9BE15D', physical: '#CDBBFF', human: '#FFA64D',
  salty: '#C5DFF8', sour: '#E4F56B', sweet: '#FFB3D1', bitter: '#CDBBFF', umami: '#F0B45A',
};

/** Each kind of lesson has its own style of label. */
export function LessonLabel({ lesson }: { lesson: Lesson }) {
  const [width, setWidth] = useState(0);
  switch (lesson.section) {
    case 'flavor':
    case 'taste':
      return <View style={[l.pill, { backgroundColor: PILL[lesson.id] }]}><Text style={[l.label, { color: color.black }]}>{lesson.title.toUpperCase()}</Text></View>;
    case 'technique':
      return <View style={[l.pill, l.outline]}><Text style={l.label}>{lesson.title.toLowerCase()}</Text></View>;
    case 'molecule':
      return <View style={[l.pill, l.outline, { borderRadius: 7, paddingHorizontal: 7 }]}><Text style={[l.label, { fontSize: 11.5 }]} numberOfLines={1}>{lesson.title.toUpperCase()}</Text></View>;
    case 'reaction':
      return (
        <View style={{ alignSelf: 'flex-start' }} onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}>
          <Text style={l.label}>{lesson.title.toLowerCase()}</Text>
          {width ? <Svg width={width} height={7}><Path d={`M0 3.5${' q2.5-4 5 0t5 0'.repeat(Math.ceil(width / 10))}`} stroke={color.text} strokeWidth={1.3} fill="none" /></Svg> : null}
        </View>
      );
  }
}

function LessonTile({ lesson }: { lesson: Lesson }) {
  const { open } = useNav();
  return (
    <Pressable onPress={() => open({ name: 'lesson', id: lesson.id })} accessibilityRole="button" accessibilityLabel={lesson.title} style={({ pressed }) => [l.tile, pressed && s.pressed]}>
      <View style={[l.art, { backgroundColor: TILE[lesson.id] ?? color.tile }]}><Drawing id={lesson.id} /></View>
      <LessonLabel lesson={lesson} />
    </Pressable>
  );
}

export function Fundamentals() {
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: BAR_SPACE }}>
      <Tip id="fundamentals" title="The fundamentals">Flavor is the goal, techniques are how you get there, and reactions and molecules explain why it works. Tap any one for a short lesson.</Tip>
      {SECTIONS.map((section) => (
        <View key={section.id}>
          <Heading title={section.title} />
          <Text style={[s.note, l.about]}>{section.about}</Text>
          <View style={l.tiles}>{LESSONS.filter((x) => x.section === section.id).map((x) => <LessonTile key={x.id} lesson={x} />)}</View>
        </View>
      ))}
    </ScrollView>
  );
}

export function LessonScreen({ id }: { id: string }) {
  const { matches, have, myList, addToList } = useStore();
  const { open } = useNav();
  const lesson = LESSON_BY_ID.get(id)!;
  const section = SECTIONS.find((x) => x.id === lesson.section)!;
  const families = lesson.foods?.map(familyOf);
  const using = useMemo(
    () =>
      matches
        .filter(({ recipe }) => (lesson.recipes ? lesson.recipes.test(recipe.steps.join(' ')) : families ? recipe.ingredients.filter((i) => families.includes(i.family)).length >= 2 : false))
        .sort((a, b) => a.missing.length - b.missing.length),
    [matches, lesson],
  );
  const frameworks = FRAMEWORKS.filter((f) => f.lessons.includes(id));

  return (
    <View style={{ flex: 1 }}>
      <TopBar title={section.title} />
      <ScrollView contentContainerStyle={{ paddingBottom: 50 }}>
        <View style={[l.hero, { backgroundColor: TILE[id] ?? color.tile }]}><View style={{ width: 190, height: 190 }}><Drawing id={id} /></View></View>
        <View style={{ padding: 20, paddingBottom: 0, gap: 12 }}>
          <Text style={s.h1} accessibilityRole="header">{lesson.title}</Text>
          <Text style={s.body}>{lesson.about}</Text>
        </View>
        <Heading title={section.pointsTitle} />
        <View style={{ paddingHorizontal: 20, gap: 14 }}>
          {lesson.points.map((p, n) => (
            <View key={p} style={{ flexDirection: 'row', gap: 14 }}>
              {lesson.section === 'technique' ? <Text style={l.num}>{n + 1}</Text> : <View style={l.bullet} />}
              <Text style={[s.body, { flex: 1 }]}>{p}</Text>
            </View>
          ))}
        </View>
        <View style={l.remember}>
          <Text style={[s.note, { color: color.tipText, fontWeight: '600' }]}>Remember</Text>
          <Text style={[s.body, { fontWeight: '600' }]}>{lesson.remember}</Text>
        </View>
        {lesson.foods ? (
          <>
            <Heading title={lesson.section === 'taste' ? `${lesson.title} foods` : 'Where you find it'} note="Tap one to put it on your grocery list." />
            <View style={[s.chips, { paddingHorizontal: 20 }]}>
              {lesson.foods.map((f) => {
                const tint = placeTint[ITEMS.get(f)?.place ?? 'pantry'];
                const on = myList.some((i) => !i.done && i.text === f);
                const got = have.has(familyOf(f));
                return <Chip key={f} label={f} icon={on || got ? 'checkmark' : 'add'} say={got ? `${f}, in your kitchen` : on ? `${f}, on your list` : `Add ${f} to your list`} bg={got ? tint.bg : tint.dark} ink={got ? tint.ink : tint.light} onPress={() => { if (!got) addToList(f); }} />;
              })}
            </View>
          </>
        ) : null}
        {frameworks.length ? (
          <>
            <Heading title="Practice with a framework" />
            <View style={[s.chips, { paddingHorizontal: 20 }]}>{frameworks.map((f) => <Chip key={f.id} label={f.title} icon="chevron-forward" onPress={() => open({ name: 'framework', id: f.id })} />)}</View>
          </>
        ) : null}
        {using.length ? (
          <>
            <Heading
              title="Recipes to try"
              action="See all"
              onAction={() => { const ids = new Set(using.map((m) => m.recipe.id)); open({ name: 'list', title: lesson.title, about: lesson.recipes ? 'Found by looking for this technique in the steps, so a few may only mention it.' : undefined, pick: (all) => all.filter((m) => ids.has(m.recipe.id)) }); }}
            />
            <Rail matches={using.slice(0, 8)} />
          </>
        ) : null}
        <Heading title="Learn next" />
        <View style={l.tiles}>{lesson.see.map((x) => <LessonTile key={x} lesson={LESSON_BY_ID.get(x)!} />)}</View>
      </ScrollView>
    </View>
  );
}

/** Photos of a finished dish of that kind, from the online recipes. The first pattern is the best match. */
const EXAMPLE: Record<string, RegExp[]> = {
  'stir-fry': [/broccoli stir.?fry/i, /stir.?fry/i], 'grain-bowl': [/quinoa/i, /couscous|bowl/i], tacos: [/fish tacos/i, /taco/i], 'sheet-pan': [/roasted (carrots|sweet)/i, /roast/i],
  curry: [/chicken curry/i, /curry/i], soup: [/white bean soup/i, /soup/i], 'fried-rice': [/fried rice/i], frittata: [/potato & cheese omelette/i, /frittata|omelette/i],
  pasta: [/penne/i, /spaghetti|pasta/i], 'big-salad': [/bulgarian green salad/i, /greek salad|salad/i], braise: [/bourguignon/i, /brais|stew/i],
};

function useExample(f: Framework) {
  const { matches } = useStore();
  return useMemo(() => {
    const photos = matches.map((m) => m.recipe).filter((r) => r.source === 'themealdb' && r.image);
    return EXAMPLE[f.id]?.map((re) => photos.find((r) => re.test(r.title))).find(Boolean);
  }, [f.id, matches]);
}

function FrameworkPicture({ framework, small }: { framework: Framework; small?: boolean }) {
  const example = useExample(framework);
  const own = useMemo(() => buildRecipe(toRecipe(framework, defaultChoices(framework), framework.id)), [framework]);
  return <Picture recipe={example ?? own} small={small} />;
}

export function FrameworkCard({ framework, width }: { framework: Framework; width?: number }) {
  const { open } = useNav();
  return (
    <Pressable onPress={() => open({ name: 'framework', id: framework.id })} accessibilityRole="button" style={({ pressed }) => [width ? { width } : l.half, pressed && s.pressed]}>
      <View style={[s.cardPhoto, { aspectRatio: 0.8 }]}><FrameworkPicture framework={framework} /></View>
      <Text style={s.cardTitle}>{framework.title}</Text>
      <Text style={s.cardNote}>Framework</Text>
    </Pressable>
  );
}

export function Frameworks() {
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: BAR_SPACE }}>
      <Tip id="frameworks" title="What are frameworks?">A framework is a dish without a fixed recipe. You get the parts, rough amounts and a method, then fill it with what you like or already have.</Tip>
      <View style={l.grid}>{FRAMEWORKS.map((f) => <FrameworkCard key={f.id} framework={f} />)}</View>
    </ScrollView>
  );
}

export function FrameworkScreen({ id }: { id: string }) {
  const f = FRAMEWORK_BY_ID.get(id)!;
  const { have, kitchenReady, saveRecipe, myRecipes } = useStore();
  const { open } = useNav();
  const [choices, setChoices] = useState<Choices>(() => defaultChoices(f));
  const recipe = useMemo(() => buildRecipe(toRecipe(f, choices, f.id)), [f, choices]);
  const example = useExample(f);
  const owns = (name: string) => have.has(familyOf(itemName(name)));

  const toggle = (part: number, option: number) =>
    setChoices((old) =>
      old.map((picked, i) => {
        if (i !== part) return picked;
        if (picked.includes(option)) return picked.filter((x) => x !== option);
        // At the limit, the newest choice takes the place of the oldest.
        return [...picked, option].slice(-f.parts[part].max);
      }),
    );

  const fillFromKitchen = () =>
    setChoices(f.parts.map((p, i) => {
      const mine = p.options.map((_, n) => n).filter((n) => owns(p.options[n].name)).slice(0, p.max);
      return mine.length ? mine : defaultChoices(f)[i].slice(0, 1);
    }));

  const save = () => {
    const main = f.named.map((i) => f.parts[i].options[choices[i][0]]?.name).filter((n) => n !== undefined);
    const wanted = main.length ? `${f.title} with ${main.join(' and ')}` : f.title;
    const same = myRecipes.filter((r) => r.title.replace(/ \d+$/, '') === wanted).length;
    const made = toRecipe(f, choices, newId('variation'), same ? `${wanted} ${same + 1}` : wanted);
    saveRecipe(made);
    open({ name: 'recipe', id: made.id });
  };

  return (
    <View style={{ flex: 1 }}>
      <TopBar title="Framework" />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={l.photo}><FrameworkPicture framework={f} /></View>
        <View style={{ padding: 20, paddingBottom: 0, gap: 10 }}>
          <Text style={s.h1} accessibilityRole="header">{f.title}</Text>
          <Text style={s.body}>{f.about}</Text>
          <Text style={s.note}>{f.servings} servings, about {f.minutes >= 90 ? `${Math.round(f.minutes / 30) / 2} hours` : `${f.minutes} minutes`}{example ? `. Photo: ${example.title}, from TheMealDB` : ''}</Text>
        </View>
        <View style={l.remember}>
          <Text style={[s.note, { color: color.tipText, fontWeight: '600' }]}>The ratio</Text>
          <Text style={[s.body, { fontWeight: '600' }]}>{f.ratio}</Text>
        </View>

        <Heading title="Build your own" note={kitchenReady ? 'A dot marks what is in your kitchen.' : 'Tap to choose what goes in each part.'} action={kitchenReady ? 'Use my kitchen' : undefined} onAction={fillFromKitchen} />
        {f.parts.map((p, i) => (
          <View key={p.name} style={l.part}>
            <Text style={l.partTitle}>{p.name}{p.max > 1 ? <Text style={s.note}>  up to {p.max}</Text> : null}</Text>
            <Text style={s.note}>{p.note}</Text>
            <View style={[s.chips, { marginTop: 8 }]}>
              {p.options.map((o, n) => {
                const on = choices[i].includes(n);
                const got = owns(o.name);
                return (
                  <Pressable key={o.name} onPress={() => toggle(i, n)} accessibilityRole="button" aria-pressed={on} accessibilityLabel={`${o.name}, ${o.measure}${got ? ', in your kitchen' : ''}`} style={({ pressed }) => [l.option, on && l.optionOn, pressed && s.pressed]}>
                    {got ? <View style={[s.dot, { backgroundColor: on ? '#4E7F1F' : '#C8F08F' }]} /> : null}
                    <Text style={[s.chipText, { color: on ? color.black : color.text }]}>{o.name}</Text>
                    {on ? <Text style={l.measure}>{o.measure}</Text> : null}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}

        <Heading title="Your version" note="Estimated, for one serving." />
        <View style={{ paddingHorizontal: 20 }}><MacroLine macros={perServing(recipe)} /></View>

        <Heading title="Method" />
        <View style={{ paddingHorizontal: 20, gap: 16 }}>
          {f.steps.map((step, n) => <View key={n} style={{ flexDirection: 'row', gap: 14 }}><Text style={l.num}>{n + 1}</Text><Text style={[s.body, { flex: 1 }]}>{step}</Text></View>)}
        </View>
        <Heading title="Good to know" />
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          {f.tips.map((tip) => <View key={tip} style={{ flexDirection: 'row', gap: 14 }}><View style={l.bullet} /><Text style={[s.body, { flex: 1 }]}>{tip}</Text></View>)}
        </View>
        <Heading title="What this teaches" />
        <View style={l.tiles}>{f.lessons.map((x) => <LessonTile key={x} lesson={LESSON_BY_ID.get(x)!} />)}</View>
      </ScrollView>
      <View style={s.foot}><Button label="Save my version" icon="layers-outline" disabled={!choices.some((c) => c.length)} onPress={save} /></View>
    </View>
  );
}

const l = StyleSheet.create({
  about: { paddingHorizontal: 20, marginTop: -8, marginBottom: 16 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, rowGap: 20 },
  tile: { width: '33.333%', paddingHorizontal: 4, gap: 9 },
  art: { width: '100%', aspectRatio: 1, borderRadius: 16, padding: '9%' },
  pill: { alignSelf: 'flex-start', minHeight: 30, justifyContent: 'center', borderRadius: 15, paddingHorizontal: 11, paddingVertical: 4, maxWidth: '100%' },
  outline: { borderWidth: 1.5, borderColor: color.text },
  label: { fontSize: 14, lineHeight: 18, fontWeight: '500', color: color.text },
  hero: { marginHorizontal: 20, borderRadius: 26, alignItems: 'center', justifyContent: 'center', height: 240 },
  num: { width: 22, fontFamily: display, fontSize: 21, lineHeight: 25, color: '#C8F08F' },
  bullet: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#C8F08F', marginTop: 9 },
  remember: { backgroundColor: color.tip, borderRadius: 20, padding: 18, marginHorizontal: 20, marginTop: 26, gap: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 13, paddingTop: 20, rowGap: 24 },
  half: { width: '50%', paddingHorizontal: 7 },
  photo: { height: 260, marginHorizontal: 20, borderRadius: 26, overflow: 'hidden', backgroundColor: color.card },
  part: { paddingHorizontal: 20, paddingBottom: 26, gap: 2 },
  partTitle: { fontFamily: display, fontSize: 19, lineHeight: 24, color: color.text },
  option: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 42, borderRadius: 21, paddingHorizontal: 15, backgroundColor: color.raised },
  optionOn: { backgroundColor: color.text },
  measure: { fontSize: 14, color: '#5B5B5B' },
});
