import { ArrowDownUp, ArrowLeftRight } from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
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

export const PAGES = ["change", "table", "trip"] as const;
export type Page = (typeof PAGES)[number];

const WORDS: Record<Page, string> = { change: "Change", table: "Table", trip: "Trip" };
const GLIDE = { duration: 420, easing: Easing.out(Easing.cubic) };

type TabsProps = { open: Page; ink: string; onOpen: (page: Page) => void };

/** Three words on the colour of the page; a thick line marks the open one. */
export function Tabs({ open, ink, onOpen }: TabsProps) {
  const insets = useSafeAreaInsets();
  return (
    <View role="tablist" style={[styles.tabs, { paddingBottom: Math.max(insets.bottom - 8, 4) }]}>
      {PAGES.map((page) => (
        <Pressable
          key={page}
          role="tab"
          aria-selected={page === open}
          onPress={() => onOpen(page)}
          style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
        >
          <Text
            maxFontSizeMultiplier={1.3}
            style={[styles.tabWord, { color: ink }, page === open && { fontFamily: fonts.bold }]}
          >
            {WORDS[page]}
          </Text>
          <View style={[styles.mark, page === open && { backgroundColor: ink }]} />
        </Pressable>
      ))}
    </View>
  );
}

type ArriveProps = { x?: number; y?: number; still?: boolean; fill?: boolean; children: ReactNode };

/** Slides its content into place once. Give it a `key` to play it again for new content. */
export function Arrive({ x = 0, y = 0, still, fill, children }: ArriveProps) {
  const reduced = useReducedMotion();
  const at = useSharedValue(reduced || still ? 1 : 0);
  useEffect(() => {
    at.set(reduced ? 1 : withTiming(1, GLIDE));
  }, [reduced, at]);
  const move = useAnimatedStyle(() => ({
    opacity: Math.min(1, at.get() * 1.6),
    transform: [{ translateX: (1 - at.get()) * x }, { translateY: (1 - at.get()) * y }],
  }));
  return (
    <Animated.View style={[fill ? styles.fill : styles.shrink, move]}>{children}</Animated.View>
  );
}

type GroundProps = { color: string; from: "top" | "bottom" | "left" | "right" };

/** A flat ground. A new colour opens over the old one like a door, starting at the seam. */
export function Ground({ color, from }: GroundProps) {
  const [{ now, was }, setColors] = useState({ now: color, was: "" });
  if (color !== now) setColors({ now: color, was: now });
  return (
    <View aria-hidden style={[styles.ground, { backgroundColor: was || now }]}>
      <Door key={now} color={now} from={from} still={was === ""} />
    </View>
  );
}

function Door({ color, from, still }: GroundProps & { still: boolean }) {
  const reduced = useReducedMotion();
  const open = useSharedValue(reduced || still ? 1 : 0);
  useEffect(() => {
    open.set(reduced ? 1 : withTiming(1, GLIDE));
  }, [reduced, open]);
  const upright = from === "top" || from === "bottom";
  const grow = useAnimatedStyle(() => ({
    transform: upright ? [{ scaleY: open.get() }] : [{ scaleX: open.get() }],
  }));
  return (
    <Animated.View
      style={[styles.ground, { backgroundColor: color, transformOrigin: from }, grow]}
    />
  );
}

/** Sits on the seam: the two currencies change places. */
export function SwapButton({ sideways, onPress }: { sideways?: boolean; onPress: () => void }) {
  const reduced = useReducedMotion();
  const turn = useSharedValue(0);
  const [turns, setTurns] = useState(0);
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));
  const Icon = sideways ? ArrowLeftRight : ArrowDownUp;
  return (
    <Pressable
      role="button"
      aria-label="Swap the currencies"
      onPress={() => {
        const next = turns + 1;
        setTurns(next);
        turn.set(reduced ? next * 180 : withTiming(next * 180, GLIDE));
        onPress();
      }}
      style={({ pressed }) => [styles.swap, pressed && { backgroundColor: colors.line }]}
    >
      <Animated.View style={spin}>
        <Icon size={24} color={colors.ink} strokeWidth={2.4} />
      </Animated.View>
    </Pressable>
  );
}

type ButtonProps = { word: string; ground?: string; ink?: string; onPress: () => void };

export function MainButton({ word, ground = colors.ink, ink = colors.pale, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: ground },
        pressed && styles.pressed,
      ]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[styles.buttonWord, { color: ink }]}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  shrink: { flexShrink: 1 },
  pressed: { opacity: 0.7 },
  ground: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
  tabs: { flexDirection: "row", paddingHorizontal: 20, gap: 28 },
  tab: { minHeight: 50, minWidth: 44, justifyContent: "center" },
  tabWord: { ...tight, fontFamily: fonts.body, fontSize: 18 },
  mark: { height: 3, marginTop: 5, alignSelf: "stretch" },
  swap: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  button: {
    flex: 1,
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  buttonWord: { ...tight, fontFamily: fonts.bold, fontSize: 19 },
});
