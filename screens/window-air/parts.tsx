import { type ReactNode, useEffect, useState } from "react";
import { BackHandler, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Page } from "./index";
import { colors, fonts, tight } from "./theme";

const TABS: { id: Page; name: string }[] = [
  { id: "room", name: "Room" },
  { id: "day", name: "Day" },
  { id: "house", name: "House" },
];
const place = (page: Page) => TABS.findIndex((tab) => tab.id === page);

/** Which tab is open and the side it came from. Android's back button goes to the first tab. */
export function useTabs(start: Page) {
  const [{ page, way }, setTab] = useState({ page: start, way: 0 });
  const go = (next: Page) => setTab({ page: next, way: Math.sign(place(next) - place(page)) });

  useEffect(() => {
    if (page === "room") return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      setTab({ page: "room", way: -1 });
      return true;
    });
    return () => listener.remove();
  }, [page]);

  return { page, way, go };
}

/** A page slides in a little from the side it lives on. Give it the page name as `key`. */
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

/** The window sill runs under every page and holds the tabs. */
export function Sill({ page, onPage }: { page: Page; onPage: (page: Page) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View role="tablist" style={[styles.sill, { paddingBottom: Math.max(insets.bottom - 8, 4) }]}>
      {TABS.map(({ id, name }) => (
        <Pressable
          key={id}
          role="tab"
          aria-selected={id === page}
          onPress={() => onPage(id)}
          style={({ pressed }) => [styles.tab, pressed && { opacity: 0.6 }]}
        >
          <View style={[styles.mark, id === page && { backgroundColor: colors.ink }]} />
          <Text
            maxFontSizeMultiplier={1.3}
            style={[styles.name, id === page && { color: colors.ink, fontFamily: fonts.strong }]}
          >
            {name}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  sill: {
    flexDirection: "row",
    paddingHorizontal: 12,
    backgroundColor: colors.sill,
    boxShadow: "0px -1px 0px rgba(30, 51, 67, 0.12)",
  },
  tab: { flex: 1, minHeight: 56, alignItems: "center", justifyContent: "center" },
  mark: { position: "absolute", top: 0, width: 44, height: 4, borderRadius: 2 },
  name: { ...tight, fontFamily: fonts.body, fontSize: 18, color: colors.muted },
});
