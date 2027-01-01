import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { findLink, fromText, linkKind, readLink, youtubeId, type Draft } from '../lib/importer.ts';
import { useNav } from '../nav.tsx';
import { newId, PREVIEW } from '../store.tsx';
import type { RawRecipe } from '../types.ts';
import { Button, s, TopBar } from '../ui/parts.tsx';
import { color, display } from '../ui/theme.ts';

const SITE = 'https://louisjacobson0225debate-pixel.github.io/cooking-app/';
/** Long enough for a slow page, short enough not to seem stuck. */
const GIVE_UP_MS = 25000;

function toRecipe(draft: Draft, link?: string): RawRecipe {
  const kind = link ? linkKind(link) : 'web';
  const id = link && kind === 'youtube' ? youtubeId(link) : undefined;
  const video = kind === 'web' ? undefined : link;
  return {
    id: newId('mine'),
    title: draft.title,
    category: draft.category || 'My recipe',
    source: 'mine',
    ingredients: draft.ingredients,
    steps: draft.steps.length ? draft.steps : video ? ['Follow the steps in the original video.'] : [],
    servings: draft.servings,
    minutes: draft.minutes,
    link,
    video,
    image: draft.image ?? (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : undefined),
  };
}

const HELP = {
  instagram: ['Open the post and tap “more” so the whole caption shows.', 'Take a screenshot and open it in Photos.', 'Press and hold on the words, choose Select All, then Copy.', 'Come back and paste it below.'],
  youtube: ['Open the video and tap the title to open the description.', 'Press and hold on the text to select it, then Copy. If that doesn’t work, take a screenshot and copy the words from Photos.', 'Come back and paste it below.'],
  web: ['Open the page and select the ingredients and steps.', 'Copy them.', 'Come back and paste them below.'],
};

const SHORTCUT = [
  'Open the Shortcuts app and tap + to make a new one. Name it “Save recipe”.',
  'Add the action Open URLs. In its box, paste the address below, and right after it add the variable Shortcut Input.',
  'Tap the i button and turn on Show in Share Sheet.',
  'In Instagram, YouTube or Safari, tap Share, then Save recipe.',
];

export function AddLink({ start }: { start?: string }) {
  const { open, swap } = useNav();
  const [text, setText] = useState(start ?? '');
  const [caption, setCaption] = useState('');
  const [state, setState] = useState<'idle' | 'reading' | 'failed'>('idle');
  const [note, setNote] = useState('');
  const [sharing, setSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const reading = useRef<AbortController | null>(null);
  const link = findLink(text);
  const kind = link ? linkKind(link) : undefined;

  const check = (draft: Draft) => swap({ name: 'newRecipe', draft: toRecipe(draft, link) });

  const read = async (address: string | undefined) => {
    if (!address) return setNote('That doesn’t look like a link. It should start with https://');
    setNote('');
    setState('reading');
    const stop = new AbortController();
    reading.current = stop;
    const timer = setTimeout(() => stop.abort(), GIVE_UP_MS);
    const draft = PREVIEW ? undefined : await readLink(address, stop.signal).catch(() => undefined);
    clearTimeout(timer);
    // Left the screen while it was loading.
    if (reading.current !== stop) return;
    if (draft) swap({ name: 'newRecipe', draft: toRecipe(draft, address) });
    else setState('failed');
  };

  useEffect(() => {
    if (start) read(findLink(start));
    return () => { reading.current?.abort(); reading.current = null; };
  }, []);

  const paste = async (set: (t: string) => void) => {
    const words = await Clipboard.getStringAsync().catch(() => '');
    if (words) { set(words); setNote(''); } else setNote('Nothing to paste. Press and hold in the box and choose Paste.');
  };

  const readCaption = () => {
    const draft = fromText(caption);
    if (draft.ingredients.length) check(draft);
    else setNote('I couldn’t find ingredients in that. Some videos only say the recipe out loud. You can write it down while you watch.');
  };

  return (
    <View style={{ flex: 1 }}>
      <TopBar title="Add from a link" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 50, gap: 14 }} keyboardShouldPersistTaps="handled">
        <Text style={s.body}>Paste a link from Instagram, YouTube or any recipe website.</Text>
        <View style={a.box}>
          <Ionicons name={kind === 'instagram' ? 'logo-instagram' : kind === 'youtube' ? 'logo-youtube' : 'link-outline'} size={21} color={color.soft} />
          <TextInput
            style={a.input}
            value={text}
            onChangeText={(t) => { setText(t); setState('idle'); setNote(''); }}
            placeholder="https://"
            placeholderTextColor={color.faint}
            accessibilityLabel="Recipe link"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            keyboardAppearance="dark"
            returnKeyType="go"
            editable={state !== 'reading'}
            onSubmitEditing={() => read(link)}
          />
          <Pressable onPress={() => paste((t) => { setText(t); setState('idle'); })} style={({ pressed }) => [a.paste, pressed && s.pressed]} accessibilityRole="button" accessibilityLabel="Paste link"><Text style={a.pasteText}>Paste</Text></Pressable>
        </View>

        {state === 'reading' ? (
          <View style={a.reading} accessibilityLiveRegion="polite"><ActivityIndicator color={color.text} /><Text style={s.body}>Reading the recipe</Text></View>
        ) : state === 'idle' ? (
          <Button label="Get the recipe" icon="download-outline" disabled={!text.trim()} onPress={() => read(link)} />
        ) : null}
        {note ? <Text style={[s.body, { color: '#F2D79B' }]} accessibilityLiveRegion="polite">{note}</Text> : null}

        {state === 'failed' && kind && link ? (
          <View style={a.card}>
            <Text style={s.h2}>{kind === 'web' ? 'I couldn’t read that page' : 'Paste the caption instead'}</Text>
            <Text style={s.note}>
              {PREVIEW ? 'This preview can’t open links, but the website can try. ' : ''}
              {kind === 'instagram' ? 'Instagram often blocks other apps from reading posts. The caption has the recipe, so copy it over:' : kind === 'youtube' ? 'The description didn’t come through, or it has no recipe in it. If you can see one:' : 'The site may block this, or the reading service may be busy. You can still copy the recipe over:'}
            </Text>
            {HELP[kind].map((h, n) => <View key={h} style={{ flexDirection: 'row', gap: 12 }}><Text style={a.num}>{n + 1}</Text><Text style={[s.body, { flex: 1 }]}>{h}</Text></View>)}
            <Button quiet label={kind === 'web' ? 'Open the page' : 'Open the video'} icon="open-outline" onPress={() => Linking.openURL(link)} />
          </View>
        ) : null}

        {state === 'failed' || !start ? (
          <View style={{ gap: 12, marginTop: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={[s.h2, { flex: 1 }]}>{state === 'failed' ? 'Paste it here' : 'Or paste a caption'}</Text>
              <Pressable onPress={() => paste(setCaption)} style={({ pressed }) => [a.paste, pressed && s.pressed]} accessibilityRole="button" accessibilityLabel="Paste caption"><Text style={a.pasteText}>Paste</Text></Pressable>
            </View>
            <TextInput multiline style={[s.input, { minHeight: 130 }]} value={caption} onChangeText={setCaption} placeholder="The words under a video, with the ingredients and steps" placeholderTextColor={color.faint} accessibilityLabel="Caption" keyboardAppearance="dark" />
            <Button quiet={state !== 'failed'} label="Make it a recipe" disabled={!caption.trim()} onPress={readCaption} />
            <Button quiet label={link && kind !== 'web' ? 'Write it while I watch' : 'Write a recipe myself'} icon="create-outline" onPress={() => (link ? check({ title: '', ingredients: [], steps: [] }) : swap({ name: 'newRecipe' }))} />
          </View>
        ) : null}

        {Platform.OS === 'web' ? (
          <View style={[a.card, { marginTop: 14 }]}>
            <Pressable onPress={() => setSharing(!sharing)} accessibilityRole="button" aria-expanded={sharing} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Text style={[s.body, { flex: 1, fontWeight: '600' }]}>Save straight from the share button</Text>
              <Ionicons name={sharing ? 'chevron-up' : 'chevron-down'} size={20} color={color.soft} />
            </Pressable>
            {sharing ? (
              <>
                <Text style={s.note}>On an iPhone, a website can’t be in the share menu by itself, but a Shortcut can open it with the link filled in. You set it up once.</Text>
                {SHORTCUT.map((h, n) => <View key={h} style={{ flexDirection: 'row', gap: 12 }}><Text style={a.num}>{n + 1}</Text><Text style={[s.body, { flex: 1 }]}>{h}</Text></View>)}
                <Text style={[s.body, { color: color.soft }]} selectable>{SITE}?add=</Text>
                <Button quiet label={copied ? 'Copied' : 'Copy the address'} icon={copied ? 'checkmark' : 'copy-outline'} onPress={async () => setCopied(await Clipboard.setStringAsync(`${SITE}?add=`).catch(() => false))} />
                <Text style={s.note}>It opens in Safari. An app icon on your home screen keeps its own separate cookbook, so if you use that, copy the link and paste it at the top of this page instead. On Android, install the site and it appears in the share menu.</Text>
              </>
            ) : null}
          </View>
        ) : null}
        <Text style={s.note}>To read a page, the link is sent to Jina Reader, a free public service. Your kitchen and saved recipes stay on this device.</Text>
      </ScrollView>
    </View>
  );
}

const a = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: color.raised, borderRadius: 27, paddingLeft: 18, paddingRight: 5, minHeight: 54 },
  input: { flex: 1, minWidth: 0, fontSize: 17, color: color.text, paddingVertical: 12 },
  paste: { minHeight: 44, borderRadius: 22, paddingHorizontal: 18, justifyContent: 'center', backgroundColor: '#C8F08F' },
  pasteText: { fontSize: 16, fontWeight: '700', color: color.black },
  reading: { flexDirection: 'row', gap: 12, alignItems: 'center', justifyContent: 'center', minHeight: 52 },
  card: { backgroundColor: color.card, borderRadius: 22, padding: 18, gap: 12 },
  num: { width: 20, fontFamily: display, fontSize: 19, lineHeight: 25, color: '#C8F08F' },
});
