import { Gabarito_700Bold } from '@expo-google-fonts/gabarito/700Bold';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavProvider, useNav, type Screen, type TabId } from './src/nav.tsx';
import { AddLink } from './src/screens/AddLink.tsx';
import { Chat } from './src/screens/Chat.tsx';
import { Cookbook, FolderPicker, FolderScreen, NewRecipe } from './src/screens/Cookbook.tsx';
import { CookMode } from './src/screens/CookMode.tsx';
import { Detail } from './src/screens/Detail.tsx';
import { Explore } from './src/screens/Explore.tsx';
import { FiltersScreen } from './src/screens/Filters.tsx';
import { Grocery, PickFood } from './src/screens/Grocery.tsx';
import { Kitchen } from './src/screens/Kitchen.tsx';
import { FrameworkScreen, LessonScreen } from './src/screens/Learn.tsx';
import { MealPlanScreen, PickMeal, Planner } from './src/screens/Planner.tsx';
import { RecipeList } from './src/screens/RecipeList.tsx';
import { StoreProvider } from './src/store.tsx';
import type { Icon } from './src/ui/parts.tsx';
import { color } from './src/ui/theme.ts';

const TABS: { id: TabId; label: string; icon: Icon; view: () => ReactNode }[] = [
  { id: 'explore', label: 'Explore', icon: 'compass', view: () => <Explore /> },
  { id: 'planner', label: 'Planner', icon: 'calendar', view: () => <Planner /> },
  { id: 'grocery', label: 'Grocery', icon: 'basket', view: () => <Grocery /> },
  { id: 'chat', label: 'Chat', icon: 'chatbubble-ellipses', view: () => <Chat /> },
  { id: 'cookbook', label: 'Cookbook', icon: 'book', view: () => <Cookbook /> },
];

function show(screen: Screen): ReactNode {
  switch (screen.name) {
    case 'recipe': return <Detail id={screen.id} />;
    case 'cook': return <CookMode id={screen.id} />;
    case 'kitchen': return <Kitchen start={screen.place} />;
    case 'filters': return <FiltersScreen />;
    case 'lesson': return <LessonScreen id={screen.id} />;
    case 'framework': return <FrameworkScreen id={screen.id} />;
    case 'mealPlan': return <MealPlanScreen id={screen.id} />;
    case 'pickMeal': return <PickMeal day={screen.day} />;
    case 'pickFood': return <PickFood />;
    case 'newRecipe': return <NewRecipe id={screen.id} draft={screen.draft} />;
    case 'addLink': return <AddLink start={screen.link} />;
    case 'folder': return <FolderScreen id={screen.id} />;
    case 'folders': return <FolderPicker recipeId={screen.recipeId} />;
    case 'list': return <RecipeList {...screen} />;
  }
}

/** A screen over the tabs. It rises in, unless the phone is set to reduce motion. */
function Layer({ top, children }: { top: boolean; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [rise] = useState(() => new Animated.Value(0));
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((still) => Animated.timing(rise, { toValue: 1, duration: still ? 0 : 190, useNativeDriver: Platform.OS !== 'web' }).start());
  }, [rise]);
  const translateY = rise.interpolate({ inputRange: [0, 1], outputRange: [36, 0] });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: color.bg, paddingTop: insets.top, paddingBottom: insets.bottom, display: top ? 'flex' : 'none', opacity: rise, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

function Main() {
  const { tab, stack, goTo } = useNav();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: color.bg }}>
      <StatusBar style="light" />
      <View style={t.phone}>
        {/* Screens stay mounted so searches and scroll positions are kept. */}
        <View style={{ flex: 1, paddingTop: insets.top, display: stack.length ? 'none' : 'flex' }}>
          {TABS.map(({ id, view }) => <View key={id} style={{ flex: 1, display: tab === id ? 'flex' : 'none' }}>{view()}</View>)}
          <View style={[t.bar, { bottom: Math.max(14, insets.bottom) }]} accessibilityRole="tablist">
            {TABS.map(({ id, label, icon }) => (
              <Pressable key={id} onPress={() => goTo(id)} style={[t.tab, tab === id && t.tabOn]} accessibilityRole="tab" accessibilityLabel={label} aria-selected={tab === id}>
                <Ionicons name={tab === id ? icon : (`${icon}-outline` as Icon)} size={23} color={tab === id ? color.text : '#D6D6D6'} />
                <Text style={t.label} maxFontSizeMultiplier={1.2}>{label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        {stack.map((screen, n) => <Layer key={`${n}-${screen.name}-${'id' in screen ? screen.id : ''}`} top={n === stack.length - 1}>{show(screen)}</Layer>)}
      </View>
    </KeyboardAvoidingView>
  );
}

export default function App() {
  const [loaded, failed] = useFonts({ Gabarito_700Bold });
  if (!loaded && !failed) return null;
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <NavProvider>
          <Main />
        </NavProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const t = StyleSheet.create({
  // Phone shaped on a computer screen too.
  phone: { flex: 1, width: '100%', maxWidth: 640, alignSelf: 'center' },
  bar: { position: 'absolute', alignSelf: 'center', flexDirection: 'row', gap: 2, backgroundColor: '#242424', borderRadius: 34, padding: 6, borderWidth: 1, borderColor: '#383838' },
  tab: { width: 68, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontSize: 11, fontWeight: '600', color: color.text },
  tabOn: { backgroundColor: '#0A0A0A' },
});
