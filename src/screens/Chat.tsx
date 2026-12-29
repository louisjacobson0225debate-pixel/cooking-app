import Ionicons from '@expo/vector-icons/Ionicons';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewInstance } from 'react-native';
import { FRAMEWORK_BY_ID } from '../data/frameworks.ts';
import { LESSON_BY_ID } from '../data/lessons.ts';
import { answer, SUGGESTIONS, type Answer } from '../lib/helper.ts';
import { useNav } from '../nav.tsx';
import { useStore } from '../store.tsx';
import { Chip, RecipeRow, s } from '../ui/parts.tsx';
import { color } from '../ui/theme.ts';

type Line = { from: 'me'; text: string } | ({ from: 'app' } & Answer);

/** Answers come from the recipes and lessons in the app. There is no AI service behind it. */
export function Chat() {
  const { matches, have, byId } = useStore();
  const { open } = useNav();
  const [lines, setLines] = useState<Line[]>([]);
  const [text, setText] = useState('');
  const scroll = useRef<ScrollViewInstance>(null);

  const send = (question: string) => {
    if (!question.trim()) return;
    setLines((old) => [...old, { from: 'me', text: question.trim() }, { from: 'app', ...answer(question, matches, have) }]);
    setText('');
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 10, gap: 2 }}>
        <Text style={s.h1} accessibilityRole="header">Kitchen helper</Text>
        <Text style={s.note}>Quick answers from the recipes and lessons in this app. It isn’t an AI chat.</Text>
      </View>
      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ paddingVertical: 12, gap: 14 }} keyboardShouldPersistTaps="handled" onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })} accessibilityLiveRegion="polite">
        {lines.length ? null : (
          <View style={{ paddingHorizontal: 20, gap: 14 }}>
            <Text style={s.body}>Ask about safe temperatures, swaps, conversions, techniques or what to cook.</Text>
            <View style={s.chips}>{SUGGESTIONS.map((q) => <Chip key={q} label={q} onPress={() => send(q)} />)}</View>
          </View>
        )}
        {lines.map((l, n) =>
          l.from === 'me' ? (
            <View key={n} style={c.me}><Text style={[s.body, { color: color.black }]}>{l.text}</Text></View>
          ) : (
            <View key={n} style={{ gap: 8 }}>
              <View style={c.app}><Text style={s.body}>{l.text}</Text></View>
              {l.recipes?.map((id) => byId.get(id)).filter((m) => m !== undefined).map((m) => <RecipeRow key={m.recipe.id} match={m} />)}
              {l.lessons || l.frameworks ? (
                <View style={[s.chips, { paddingHorizontal: 20 }]}>
                  {l.lessons?.map((id) => <Chip key={id} label={LESSON_BY_ID.get(id)!.title} icon="chevron-forward" onPress={() => open({ name: 'lesson', id })} />)}
                  {l.frameworks?.map((id) => <Chip key={id} label={`${FRAMEWORK_BY_ID.get(id)!.title} framework`} icon="chevron-forward" onPress={() => open({ name: 'framework', id })} />)}
                </View>
              ) : null}
            </View>
          ),
        )}
      </ScrollView>
      <View style={c.bar}>
        <TextInput style={c.input} value={text} onChangeText={setText} placeholder="Ask a cooking question" placeholderTextColor={color.soft} accessibilityLabel="Ask a cooking question" keyboardAppearance="dark" returnKeyType="send" submitBehavior="submit" onSubmitEditing={() => send(text)} />
        <Pressable onPress={() => send(text)} style={({ pressed }) => [c.send, pressed && s.pressed]} accessibilityRole="button" accessibilityLabel="Send">
          <Ionicons name="arrow-up" size={23} color={color.black} />
        </Pressable>
      </View>
    </View>
  );
}

const c = StyleSheet.create({
  me: { alignSelf: 'flex-end', maxWidth: '82%', backgroundColor: '#C8F08F', borderRadius: 22, borderBottomRightRadius: 6, paddingHorizontal: 16, paddingVertical: 11, marginHorizontal: 20 },
  app: { alignSelf: 'flex-start', maxWidth: '88%', backgroundColor: color.card, borderRadius: 22, borderBottomLeftRadius: 6, paddingHorizontal: 16, paddingVertical: 12, marginHorizontal: 20 },
  // Sits just above the floating tabs.
  bar: { flexDirection: 'row', alignItems: 'center', backgroundColor: color.raised, borderRadius: 27, paddingLeft: 18, paddingRight: 5, minHeight: 54, marginHorizontal: 16, marginBottom: 102, marginTop: 6 },
  input: { flex: 1, minWidth: 0, fontSize: 17, color: color.text, paddingVertical: 12 },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.text, alignItems: 'center', justifyContent: 'center' },
});
