import { type ReactNode, useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fonts, tight } from "./theme";

const TABS_HEIGHT = 56;
/** What pages keep free at the bottom for the tabs. */
export const useTabSpace = () => TABS_HEIGHT + Math.max(useSafeAreaInsets().bottom, 8);

/** A page comes in a little from the side it lives on. Give it the page name as `key`. */
export function PageTurn({ way, children }: { way: number; children: ReactNode }) {
  const still = useReducedMotion();
  const at = useSharedValue(way === 0 || still ? 1 : 0);
  useEffect(() => {
    at.set(still ? 1 : withTiming(1, { duration: 280, easing: Easing.out(Easing.cubic) }));
  }, [still, at]);
  const move = useAnimatedStyle(() => ({
    opacity: at.get(),
    transform: [{ translateX: (1 - at.get()) * way * 36 }],
  }));
  return <Animated.View style={[{ flex: 1 }, move]}>{children}</Animated.View>;
}

type TabsProps<Id extends string> = {
  tabs: { id: Id; word: string }[];
  open: Id;
  ink: string;
  onOpen: (id: Id) => void;
};

/** Three words on the sky itself; the open one is underlined. */
export function Tabs<Id extends string>({ tabs, open, ink, onOpen }: TabsProps<Id>) {
  const bottom = useTabSpace() - TABS_HEIGHT;
  return (
    <View role="tablist" style={[styles.tabs, { bottom }]}>
      {tabs.map((tab) => (
        <Pressable
          key={tab.id}
          role="tab"
          aria-selected={tab.id === open}
          onPress={() => onOpen(tab.id)}
          style={({ pressed }) => [styles.tab, pressed && { opacity: 0.6 }]}
        >
          <Text
            maxFontSizeMultiplier={1.15}
            style={[styles.word, { color: ink }, tab.id === open && { fontFamily: fonts.bold }]}
          >
            {tab.word}
          </Text>
          <View style={[styles.under, tab.id === open && { backgroundColor: ink }]} />
        </Pressable>
      ))}
    </View>
  );
}

/** Where each line of rain starts (share of the width and height) and how long it is. */
const LINES = [
  [0.04, 0.1, 74],
  [0.13, 0.62, 52],
  [0.21, 0.34, 96],
  [0.3, 0.86, 60],
  [0.37, 0.05, 58],
  [0.46, 0.5, 88],
  [0.55, 0.22, 50],
  [0.62, 0.74, 78],
  [0.71, 0.4, 62],
  [0.79, 0.93, 90],
  [0.87, 0.16, 70],
  [0.95, 0.58, 54],
];
const FALL = 1500;

type RainProps = { width: number; height: number; wind: number; color: string; falling: boolean };

/** Lines of rain over its whole parent, leaning with the wind. */
export function Rain({ width, height, wind, color, falling }: RainProps) {
  const still = useReducedMotion();
  const at = useSharedValue(0);
  useEffect(() => {
    if (!falling || still) return;
    at.set(0);
    at.set(withRepeat(withTiming(1, { duration: FALL, easing: Easing.linear }), -1));
    return () => cancelAnimation(at);
  }, [falling, still, at]);
  const fall = useAnimatedStyle(() => ({ transform: [{ translateY: at.get() * height }] }));

  return (
    <View aria-hidden pointerEvents="none" style={styles.rain}>
      <View style={{ width, height, transform: [{ rotate: `${Math.min(wind, 30) * 0.5}deg` }] }}>
        <Animated.View style={fall}>
          {/* Two screens of the same lines, one above the other, so the loop has no seam. */}
          {[-2, -1, 0, 1].map((turn) =>
            LINES.map(([x, y, length]) => (
              <View
                key={`${turn}-${x}`}
                style={[
                  styles.drop,
                  {
                    left: x * width,
                    top: (y + turn) * height,
                    height: length,
                    backgroundColor: color,
                  },
                ]}
              />
            )),
          )}
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { position: "absolute", left: 14, flexDirection: "row", gap: 4 },
  tab: {
    minWidth: 56,
    height: TABS_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: 10,
  },
  word: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 22 },
  under: { alignSelf: "stretch", height: 2 },
  rain: { ...StyleSheet.absoluteFill, overflow: "hidden" },
  drop: { position: "absolute", width: 1.5, borderRadius: 1 },
});
