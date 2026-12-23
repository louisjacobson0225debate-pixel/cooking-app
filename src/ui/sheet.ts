import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Space to leave at the top of a pop-up. On the iPhone app it is a sheet that starts below
 * the clock, but on the website it fills the screen and would sit under it.
 */
export function useSheetTop(): number {
  const { top } = useSafeAreaInsets();
  return Platform.OS === 'web' ? top : 0;
}
