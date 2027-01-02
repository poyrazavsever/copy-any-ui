import { type ReactNode, useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

export const PAGES = ["now", "meet", "places"] as const;
export type Page = (typeof PAGES)[number];
const WORDS: Record<Page, string> = { now: "Now", meet: "Meet", places: "Places" };

/** Three words in the numerals' type; the open one stands on an orange line. */
export function Tabs({ open, onOpen }: { open: Page; onOpen: (page: Page) => void }) {
  const insets = useSafeAreaInsets();
  const dark = open === "now";
  return (
    <View role="tablist" style={[styles.tabs, { paddingBottom: Math.max(insets.bottom - 8, 4) }]}>
      {PAGES.map((page) => {
        const on = page === open;
        const color = dark
          ? on
            ? colors.white
            : colors.mutedOnInk
          : on
            ? colors.ink
            : colors.muted;
        return (
          <Pressable
            key={page}
            role="tab"
            aria-selected={on}
            onPress={() => onOpen(page)}
            style={({ pressed }) => [styles.tab, pressed && { opacity: 0.6 }]}
          >
            <Text maxFontSizeMultiplier={1.2} style={[styles.tabWord, { color }]}>
              {WORDS[page]}
            </Text>
            <View style={[styles.mark, on && { backgroundColor: colors.orange }]} />
          </Pressable>
        );
      })}
    </View>
  );
}

export function MainButton({ word, onPress }: { word: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { opacity: 0.8 }]}
    >
      <Text maxFontSizeMultiplier={1.3} style={styles.buttonWord}>
        {word}
      </Text>
    </Pressable>
  );
}

/** A page slides in a little from the side its tab is on. Give it the page name as `key`. */
export function PageTurn({ way, children }: { way: number; children: ReactNode }) {
  const still = useReducedMotion();
  const at = useSharedValue(way === 0 || still ? 1 : 0);
  useEffect(() => {
    at.set(still ? 1 : withTiming(1, { duration: 240, easing: Easing.out(Easing.cubic) }));
  }, [still, at]);
  const move = useAnimatedStyle(() => ({
    opacity: at.get(),
    transform: [{ translateX: (1 - at.get()) * way * 36 }],
  }));
  return <Animated.View style={[styles.fill, move]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  tabs: { flexDirection: "row", gap: 28, paddingHorizontal: 20 },
  tab: { minWidth: 48, minHeight: 52, justifyContent: "center", gap: 3 },
  tabWord: { ...tight, fontFamily: fonts.numeral, fontSize: 23, lineHeight: 28 },
  mark: { height: 3 },
  button: {
    minHeight: 58,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    backgroundColor: colors.orange,
  },
  buttonWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
});
