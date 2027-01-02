import { CalendarDays, ClipboardList, type LucideIcon, Timer } from "lucide-react-native";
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
import { PEOPLE, type PersonId } from "./data";
import { colors, fonts, tight } from "./theme";

export const PAGES = ["brush", "week", "visits"] as const;
export type Page = (typeof PAGES)[number];

const TABS: Record<Page, { word: string; Icon: LucideIcon }> = {
  brush: { word: "Brush", Icon: Timer },
  week: { word: "Week", Icon: CalendarDays },
  visits: { word: "Visits", Icon: ClipboardList },
};

type TabsProps = { open: Page; ground: string; onOpen: (page: Page) => void };

/** The tabs take the colour of the page; the open one shows its name. */
export function Tabs({ open, ground, onOpen }: TabsProps) {
  const insets = useSafeAreaInsets();
  return (
    <View
      role="tablist"
      style={[
        styles.tabs,
        { backgroundColor: ground, paddingBottom: Math.max(insets.bottom - 6, 6) },
      ]}
    >
      {PAGES.map((page) => {
        const { word, Icon } = TABS[page];
        const on = page === open;
        return (
          <Pressable
            key={page}
            role="tab"
            aria-selected={on}
            onPress={() => onOpen(page)}
            style={({ pressed }) => [styles.tab, pressed && { opacity: 0.6 }]}
          >
            <Icon size={24} color={colors.ink} strokeWidth={on ? 2.8 : 2} />
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.tabWord, on && { fontFamily: fonts.bold }]}
            >
              {word}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Whose teeth. The same row on the brush page and at the dentist. */
export function Names({ who, onPick }: { who: PersonId; onPick: (id: PersonId) => void }) {
  return (
    <View role="radiogroup" aria-label="Who" style={styles.names}>
      {PEOPLE.map(({ id, name }) => (
        <Pressable
          key={id}
          role="radio"
          aria-checked={id === who}
          aria-label={name}
          onPress={() => onPick(id)}
          style={({ pressed }) => [
            styles.name,
            id === who && { backgroundColor: colors.ink },
            pressed && { opacity: 0.7 },
          ]}
        >
          <Text
            maxFontSizeMultiplier={1.2}
            style={[styles.nameWord, id === who && { color: colors.white }]}
          >
            {name}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function MainButton({ word, onPress }: { word: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { transform: [{ scale: 0.98 }] }]}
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
    at.set(still ? 1 : withTiming(1, { duration: 260, easing: Easing.out(Easing.cubic) }));
  }, [still, at]);
  const move = useAnimatedStyle(() => ({
    opacity: at.get(),
    transform: [{ translateX: (1 - at.get()) * way * 40 }],
  }));
  return <Animated.View style={[styles.fill, move]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  tabs: { flexDirection: "row", paddingHorizontal: 12 },
  tab: { flex: 1, minHeight: 54, alignItems: "center", justifyContent: "center", gap: 2 },
  tabWord: { ...tight, fontFamily: fonts.body, fontSize: 14, color: colors.ink },
  names: { flexDirection: "row", gap: 4, paddingHorizontal: 16 },
  name: { minHeight: 46, justifyContent: "center", paddingHorizontal: 18, borderRadius: 23 },
  nameWord: { ...tight, fontFamily: fonts.bold, fontSize: 20, color: colors.ink },
  button: {
    flex: 1,
    minHeight: 64,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    borderRadius: 32,
    backgroundColor: colors.ink,
  },
  buttonWord: { ...tight, fontFamily: fonts.bold, fontSize: 21, color: colors.white },
});
