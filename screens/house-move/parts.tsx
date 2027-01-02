import { CalendarCheck, type LucideIcon, Package, Truck } from "lucide-react-native";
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

export const PAGES = ["boxes", "lorry", "days"] as const;
export type Page = (typeof PAGES)[number];

const TABS: Record<Page, { word: string; Icon: LucideIcon }> = {
  boxes: { word: "Boxes", Icon: Package },
  lorry: { word: "Lorry", Icon: Truck },
  days: { word: "Days", Icon: CalendarCheck },
};

/** The brown road under every page. */
export function Tabs({ open, onOpen }: { open: Page; onOpen: (page: Page) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View role="tablist" style={[styles.tabs, { paddingBottom: Math.max(insets.bottom - 8, 4) }]}>
      {PAGES.map((page) => {
        const { word, Icon } = TABS[page];
        const color = page === open ? colors.yellow : colors.onInk;
        return (
          <Pressable
            key={page}
            role="tab"
            aria-selected={page === open}
            aria-label={word}
            onPress={() => onOpen(page)}
            style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
          >
            <Icon size={22} color={color} strokeWidth={2.2} />
            <Text maxFontSizeMultiplier={1.2} style={[styles.tabWord, { color }]}>
              {word}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

type ButtonProps = { word: string; onRoad?: boolean; onPress: () => void };

/** The one main action of a page: brown in daylight, yellow on the road. */
export function MainButton({ word, onRoad = false, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: onRoad ? colors.yellow : colors.ink },
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.4}
        style={[styles.buttonWord, { color: onRoad ? colors.ink : colors.white }]}
      >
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
    at.set(still ? 1 : withTiming(1, { duration: 260, easing: Easing.out(Easing.cubic) }));
  }, [still, at]);
  const move = useAnimatedStyle(() => ({
    opacity: at.get(),
    transform: [{ translateX: (1 - at.get()) * way * 40 }],
  }));
  return <Animated.View style={[styles.page, move]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  tabs: { flexDirection: "row", paddingTop: 6, backgroundColor: colors.ink },
  tab: { flex: 1, minHeight: 50, alignItems: "center", justifyContent: "center", gap: 3 },
  tabWord: { ...tight, fontFamily: fonts.bold, fontSize: 13 },
  pressed: { opacity: 0.6 },
  button: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    paddingHorizontal: 16,
  },
  buttonWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, textAlign: "center" },
});
