import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { ACCOUNT, CARD } from "./data";
import { Leaf } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { width: number; back: boolean; frozen: boolean; onFlip: () => void };

/** The bank card, upright. It turns over around its long side; a tap halfway turns it back. */
export function BankCard({ width, back, frozen, onFlip }: Props) {
  const still = useReducedMotion();
  const turn = useSharedValue(back ? 180 : 0);

  useEffect(() => {
    const to = back ? 180 : 0;
    turn.set(still ? to : withSpring(to, { stiffness: 130, damping: 19 }));
  }, [back, still, turn]);

  // The side facing away is hidden by hand: Android doesn't always hide it for drawings.
  const front = useAnimatedStyle(() => ({
    opacity: turn.get() < 90 ? 1 : 0,
    transform: [{ perspective: 900 }, { rotateY: `${turn.get()}deg` }],
  }));
  const behind = useAnimatedStyle(() => ({
    opacity: turn.get() < 90 ? 0 : 1,
    transform: [{ perspective: 900 }, { rotateY: `${turn.get() - 180}deg` }],
  }));

  const ground = { backgroundColor: frozen ? colors.frost : colors.butter };
  const [first, second, third, fourth] = CARD.number.split(" ");
  return (
    <Pressable
      role="button"
      aria-label={back ? "Turn the card to its front" : "Turn the card to see its number"}
      onPress={onFlip}
      style={{ width, height: width * 1.586 }}
    >
      <Animated.View aria-hidden={back} style={[styles.side, ground, front]}>
        <Leaf color={colors.forest} vein={frozen ? colors.frost : colors.butter} />
        <Text maxFontSizeMultiplier={1.1} style={styles.word}>
          {ACCOUNT.holder}
          {frozen && "\nFrozen"}
        </Text>
      </Animated.View>

      <Animated.View aria-hidden={!back} style={[styles.side, ground, behind]}>
        <View style={styles.stripe} />
        <View>
          <Text maxFontSizeMultiplier={1.1} style={styles.number}>
            {first} {second}
          </Text>
          <Text maxFontSizeMultiplier={1.1} style={styles.number}>
            {third} {fourth}
          </Text>
        </View>
        <View>
          <Text maxFontSizeMultiplier={1.1} style={styles.word}>
            Until {CARD.until}
          </Text>
          <Text maxFontSizeMultiplier={1.1} style={styles.word}>
            Code {CARD.code}
          </Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  side: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: "space-between",
    padding: 18,
    overflow: "hidden",
    borderRadius: 18,
  },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 16, lineHeight: 23, color: colors.forest },

  stripe: { height: 44, marginHorizontal: -18, marginTop: 8, backgroundColor: colors.forest },
  number: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 22,
    lineHeight: 32,
    fontVariant: ["tabular-nums"],
    color: colors.forest,
  },
});
