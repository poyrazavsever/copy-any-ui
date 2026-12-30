import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Art } from "./art";
import type { Card } from "./cards";
import { colors, fonts, tight } from "./theme";

type Props = {
  card: Card;
  y: number;
  width: number;
  height: number;
  /** Lies above every other card while it moves. */
  front: boolean;
  frozen: boolean;
  /** Milliseconds to wait, so the cards don't all leave at once. */
  wait: number;
  label: string;
  onPress: () => void;
};

export function BankCard({ card, y, width, height, front, frozen, wait, label, onPress }: Props) {
  const still = useReducedMotion();
  const top = useSharedValue(y);
  const cold = useSharedValue(frozen ? 1 : 0);
  const press = useSharedValue(0);

  useEffect(() => {
    top.set(still ? y : withDelay(wait, withSpring(y, { stiffness: 190, damping: 21, mass: 1 })));
  }, [y, wait, still, top]);
  useEffect(() => {
    const to = frozen ? 1 : 0;
    cold.set(still ? to : withTiming(to, { duration: 520 }));
  }, [frozen, still, cold]);

  const place = useAnimatedStyle(() => ({
    transform: [{ translateY: top.get() }, { scale: 1 - press.get() * 0.02 }],
  }));
  // The frost is one pale disc that grows out of the lower corner until it covers the card.
  const frost = useAnimatedStyle(() => ({ transform: [{ scale: cold.get() }] }));
  const words = useAnimatedStyle(() => ({
    color: interpolateColor(cold.get(), [0.5, 1], [card.words, colors.ink]),
  }));
  const says = useAnimatedStyle(() => ({ opacity: Math.max(0, cold.get() * 2 - 1) }));
  const reach = Math.hypot(width, height) * 1.05;

  return (
    <Animated.View style={[styles.place, { width, height, zIndex: front ? 1 : 0 }, place]}>
      <Pressable
        role="button"
        aria-label={label}
        onPress={onPress}
        onPressIn={() => press.set(withTiming(still ? 0 : 1, { duration: 90 }))}
        onPressOut={() => press.set(withTiming(0, { duration: 160 }))}
        style={[styles.card, { backgroundColor: card.fill }]}
      >
        <Art name={card.art} paint={card.paint} />
        <Animated.View
          style={[
            styles.frost,
            {
              left: width - reach,
              top: height - reach,
              width: reach * 2,
              height: reach * 2,
              borderRadius: reach,
            },
            frost,
          ]}
        />
        <View style={styles.head}>
          <Animated.Text maxFontSizeMultiplier={1.1} style={[styles.name, words]}>
            {card.name}
          </Animated.Text>
          <Animated.Text maxFontSizeMultiplier={1.1} style={[styles.number, words]}>
            •• {card.last4}
          </Animated.Text>
        </View>
        <Animated.Text aria-hidden maxFontSizeMultiplier={1.1} style={[styles.frozen, says]}>
          Frozen
        </Animated.Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  place: { position: "absolute", top: 0, left: 16 },
  card: {
    flex: 1,
    overflow: "hidden",
    borderRadius: 22,
    boxShadow: "0px -2px 14px rgba(33, 27, 43, 0.16)",
  },
  frost: { position: "absolute", backgroundColor: colors.frost, opacity: 0.86 },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 50,
    paddingHorizontal: 20,
  },
  name: { ...tight, fontFamily: fonts.display, fontSize: 22, letterSpacing: -0.6 },
  number: { ...tight, fontFamily: fonts.bold, fontSize: 16 },
  frozen: {
    ...tight,
    position: "absolute",
    left: 20,
    bottom: 14,
    fontFamily: fonts.display,
    fontSize: 44,
    letterSpacing: -1.8,
    color: colors.ink,
  },
});
