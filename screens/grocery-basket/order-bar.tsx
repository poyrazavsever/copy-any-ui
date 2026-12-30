import { ChevronUp } from "lucide-react-native";
import { useEffect, useRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
} from "react-native-reanimated";
import { type Basket, euros, GOODS } from "./goods";
import { colors, fonts, tight } from "./theme";

/** The closed bar, without the safe area below it. */
export const BAR = 92;
const LINE = 56;
/** The order button with the space above it. */
const BUTTON = 76;
const OPEN = { stiffness: 190, damping: 24, mass: 1 };

type Props = {
  basket: Basket;
  open: boolean;
  ordered: boolean;
  /** The tallest the open order may get, and the safe area at the foot. */
  most: number;
  bottom: number;
  onToggle: () => void;
  onOrder: () => void;
  onAgain: () => void;
};

/** One green block: a bar while you shop, the whole order when you open it. */
export function OrderBar(props: Props) {
  const { basket, open, ordered, most, bottom, onToggle, onOrder, onAgain } = props;
  const still = useReducedMotion();
  const rise = useSharedValue(0);
  const bump = useSharedValue(0);
  const lines = GOODS.filter((good) => basket[good.id]);
  const count = lines.reduce((sum, good) => sum + (basket[good.id] ?? 0), 0);
  const total = lines.reduce((sum, good) => sum + good.price * (basket[good.id] ?? 0), 0);
  const before = useRef(total);
  const shut = BAR + bottom;
  const foot = Math.max(bottom, 16);
  // As tall as its lines need; a long list scrolls.
  const full = Math.min(most, BAR + lines.length * LINE + BUTTON + foot);
  const tall = useSharedValue(shut);

  useEffect(() => {
    const to = open ? full : shut;
    tall.set(still ? to : withSpring(to, OPEN));
  }, [open, full, shut, still, tall]);

  useEffect(() => {
    rise.set(still ? Number(open) : withSpring(open ? 1 : 0, OPEN));
  }, [open, still, rise]);

  useEffect(() => {
    if (before.current === total) return;
    before.current = total;
    if (still) return;
    bump.set(
      withSequence(
        withSpring(1, { stiffness: 500, damping: 22 }),
        withSpring(0, { stiffness: 220, damping: 12 }),
      ),
    );
  }, [total, still, bump]);

  const block = useAnimatedStyle(() => ({
    height: tall.get() + bump.get() * 16,
  }));
  const sum = useAnimatedStyle(() => ({ transform: [{ scale: 1 + bump.get() * 0.12 }] }));
  const arrow = useAnimatedStyle(() => ({ transform: [{ rotate: `${rise.get() * 180}deg` }] }));

  const inside = useAnimatedStyle(() => ({ opacity: rise.get() }));

  let words = `${count} ${count === 1 ? "thing" : "things"}`;
  if (!count) words = "Tap what you like";
  if (ordered) words = "Coming tomorrow";

  return (
    <Animated.View style={[styles.block, block]}>
      <Pressable
        role="button"
        aria-expanded={open}
        aria-label={`${open ? "Close" : "Open"} your order, ${words}, ${euros(total)}`}
        disabled={!count}
        onPress={onToggle}
        style={styles.bar}
      >
        <Animated.View style={[styles.sum, sum]}>
          <Text maxFontSizeMultiplier={1.15} style={styles.total}>
            {euros(total)}
          </Text>
        </Animated.View>
        <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.words}>
          {words}
        </Text>
        {count > 0 && (
          <Animated.View style={arrow}>
            <ChevronUp size={28} strokeWidth={2.6} color={colors.onBar} />
          </Animated.View>
        )}
      </Pressable>

      <Animated.View
        aria-hidden={!open}
        pointerEvents={open ? "auto" : "none"}
        style={[styles.order, { height: full - BAR }, inside]}
      >
        <ScrollView bounces={false} style={styles.lines}>
          {lines.map((good) => (
            <View key={good.id} style={styles.line}>
              <Text style={[styles.lineText, styles.many]}>{basket[good.id]}</Text>
              <Text style={[styles.lineText, styles.grow]}>{good.name}</Text>
              <Text style={styles.lineText}>{euros(good.price * (basket[good.id] ?? 0))}</Text>
            </View>
          ))}
        </ScrollView>
        <Pressable
          role={open ? "button" : undefined}
          disabled={!open}
          onPress={ordered ? onAgain : onOrder}
          style={({ pressed }) => [
            styles.button,
            { marginBottom: foot },
            pressed && styles.pressed,
          ]}
        >
          <Text maxFontSizeMultiplier={1.4} style={styles.buttonText}>
            {ordered ? "Start a new list" : "Order for tomorrow"}
          </Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  block: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    overflow: "hidden",
    backgroundColor: colors.bar,
  },
  bar: { height: BAR, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20 },
  sum: { transformOrigin: "0% 50%" },
  total: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 42,
    lineHeight: 50,
    letterSpacing: -1.6,
    fontVariant: ["tabular-nums"],
    color: colors.onBar,
  },
  words: {
    ...tight,
    flex: 1,
    textAlign: "right",
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.onBar,
  },
  order: { paddingHorizontal: 20 },
  lines: { flex: 1 },
  line: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: LINE,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  grow: { flex: 1 },
  many: { minWidth: 36 },
  lineText: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 19,
    lineHeight: 26,
    fontVariant: ["tabular-nums"],
    color: colors.onBar,
  },
  button: {
    minHeight: 60,
    marginTop: 16,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.button,
    borderRadius: 16,
  },
  pressed: { opacity: 0.8 },
  buttonText: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 19,
    lineHeight: 25,
    color: colors.onButton,
  },
});
