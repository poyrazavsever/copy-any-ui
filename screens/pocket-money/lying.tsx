import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { euros } from "./data";
import { isNote, Money, sizeOf } from "./money";
import type { Spot } from "./pile";
import { colors } from "./theme";

const FALL = { stiffness: 190, damping: 23 };

type Props = {
  spot: Spot;
  picked: boolean;
  /** Came in just now, so it falls from above. */
  fresh: boolean;
  /** On its way out to be spent. */
  leaving: boolean;
  order: number;
  onPress: () => void;
};

/** One note or coin in the purse. Picked it stands up, taken it flies out, and it always has weight. */
export function Lying({ spot, picked, fresh, leaving, order, onPress }: Props) {
  const still = useReducedMotion();
  const { piece, turn } = spot;
  const top = leaving ? -380 : spot.y - (picked ? 18 : 0);
  const x = useSharedValue(spot.x);
  const y = useSharedValue(fresh && !still ? -380 : spot.y);

  useEffect(() => {
    if (still) {
      x.set(spot.x);
      y.set(top);
    } else if (leaving) {
      y.set(withTiming(top, { duration: 420, easing: Easing.in(Easing.cubic) }));
    } else {
      x.set(withSpring(spot.x, FALL));
      y.set(fresh ? withDelay(240 + order * 90, withSpring(top, FALL)) : withSpring(top, FALL));
    }
  }, [spot.x, top, leaving, fresh, order, still, x, y]);

  const move = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }, { rotate: `${turn}deg` }],
  }));
  const radius = isNote(piece.cents) ? 10 : sizeOf(piece.cents).width / 2 + 4;

  return (
    <Animated.View style={[styles.piece, move]}>
      <Pressable
        role="button"
        aria-pressed={picked}
        aria-label={`${isNote(piece.cents) ? "Note" : "Coin"}, ${euros(piece.cents)}`}
        onPress={onPress}
      >
        <Money cents={piece.cents} />
        {picked && <View style={[styles.ring, { borderRadius: radius }]} />}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  piece: { position: "absolute", left: 0, top: 0 },
  ring: {
    position: "absolute",
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderWidth: 4,
    borderColor: colors.white,
    pointerEvents: "none",
  },
});
