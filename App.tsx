import { Gabarito_700Bold } from '@expo-google-fonts/gabarito/700Bold';
import { useFonts } from 'expo-font';
import Ionicons from '@expo/vector-icons/Ionicons';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Detail } from './src/screens/Detail.tsx';
import { FindMeal } from './src/screens/FindMeal.tsx';
import { Groceries } from './src/screens/Groceries.tsx';
import { Kitchen } from './src/screens/Kitchen.tsx';
import { Plan } from './src/screens/Plan.tsx';
import { Recipes } from './src/screens/Recipes.tsx';
import { StoreProvider, useStore } from './src/store.tsx';
import { color } from './src/ui/theme.ts';

const TABS = [
  { id: 'recipes', label: 'Recipes', icon: 'book' },
  { id: 'find', label: 'Find', icon: 'restaurant' },
  { id: 'plan', label: 'Plan', icon: 'calendar' },
  { id: 'groceries', label: 'Groceries', icon: 'cart' },
  { id: 'kitchen', label: 'Kitchen', icon: 'basket' },
] as const;

type TabId = (typeof TABS)[number]['id'];

function Main() {
  const { matches } = useStore();
  const [tab, setTab] = useState<TabId>('recipes');
  const [openId, setOpenId] = useState<string | null>(null);
  const opened = matches.find((m) => m.recipe.id === openId);
  const close = () => setOpenId(null);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.ink }} edges={['top']}>
      <StatusBar style="light" />
      <View style={{ flex: 1, backgroundColor: color.white }}>
        {/* Screens stay mounted so searches and scroll positions are kept. */}
        {TABS.map(({ id }) => (
          <View key={id} style={{ flex: 1, display: tab === id ? 'flex' : 'none' }}>
            {id === 'recipes' ? <Recipes open={setOpenId} /> : id === 'kitchen' ? <Kitchen /> : id === 'plan' ? <Plan open={setOpenId} goToGroceries={() => setTab('groceries')} /> : id === 'groceries' ? <Groceries goToPlan={() => setTab('plan')} /> : <FindMeal open={setOpenId} goToKitchen={() => setTab('kitchen')} />}
          </View>
        ))}
      </View>
      <SafeAreaView edges={['bottom']} style={{ backgroundColor: color.white }}>
        <View style={t.bar} accessibilityRole="tablist">
          {TABS.map(({ id, label, icon }) => (
            <Pressable key={id} onPress={() => setTab(id)} style={t.tab} accessibilityRole="tab" accessibilityLabel={label} aria-selected={tab === id}>
              <Ionicons name={tab === id ? icon : `${icon}-outline`} size={24} color={tab === id ? color.ink : color.soft} />
              <Text style={[t.label, tab === id && { color: color.ink, fontWeight: '700' }]}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </SafeAreaView>
      <Modal visible={!!opened} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
        {opened ? <Detail key={opened.recipe.id} match={opened} close={close} /> : null}
      </Modal>
    </SafeAreaView>
  );
}

export default function App() {
  const [loaded, failed] = useFonts({ Gabarito_700Bold });
  if (!loaded && !failed) return null;
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Main />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const t = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: 1, borderColor: color.line, paddingTop: 6 },
  tab: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontSize: 13, color: color.soft },
});
