import { type ReactNode, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import type { Tone } from "./data";
import { colors } from "./theme";

export const TONES: Record<Tone, { face: string; edge: string; words: string; quiet: string }> = {
  orange: { face: colors.orange, edge: colors.orangeEdge, words: colors.ink, quiet: colors.ink },
  blue: { face: colors.blue, edge: colors.blueEdge, words: colors.card, quiet: colors.card },
  white: { face: colors.card, edge: colors.cardEdge, words: colors.ink, quiet: colors.muted },
};

export const RADIUS = 28;
/** How far each card below looks out. */
export const STEP = 4;

type Props = { tone: Tone; count: number; children: ReactNode; fill?: boolean };

/** A pile of cards: what lies on top, and one edge for every card below it. */
export function Pile({ tone, count, children, fill }: Props) {
  const still = useReducedMotion();
  const below = Math.max(0, count - 1);
  const thick = useSharedValue(below);

  useEffect(() => {
    thick.set(still ? below : withTiming(below, { duration: 260 }));
  }, [below, still, thick]);

  const room = useAnimatedStyle(() => ({ paddingBottom: thick.get() * STEP }));
  return (
    <Animated.View style={[fill && styles.fill, room]}>
      <View style={fill && styles.fill}>
        {Array.from({ length: below }, (_, i) => (
          <View
            // biome-ignore lint/suspicious/noArrayIndexKey: the edges are all alike
            key={i}
            style={[
              styles.edge,
              {
                bottom: (i - below) * STEP,
                backgroundColor: TONES[tone].face,
                borderColor: TONES[tone].edge,
              },
            ]}
          />
        ))}
        {children}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  edge: {
    position: "absolute",
    left: 0,
    right: 0,
    height: RADIUS * 2.5,
    borderRadius: RADIUS,
    borderBottomWidth: 1.5,
  },
});
