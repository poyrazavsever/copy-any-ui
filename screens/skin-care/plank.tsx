import { Check } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import type { Product, ProductId } from "./data";
import { Bottle } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  products: Product[];
  down: ProductId[];
  tall: number;
  onUse: (id: ProductId) => void;
  onOpen: (id: ProductId) => void;
};

/** One shelf: bottles on a board, and under each its name and a mark for "used". */
export function Plank({ products, down, tall, onUse, onOpen }: Props) {
  return (
    <View>
      <View style={[styles.row, { height: tall + 14 }]}>
        {products.map((one) => (
          <Pressable
            key={one.id}
            role="button"
            aria-label={`${one.name}, details`}
            onPress={() => onOpen(one.id)}
            style={styles.place}
          >
            <Standing one={one} away={down.includes(one.id)} tall={tall} />
          </Pressable>
        ))}
      </View>
      <View style={styles.board} />
      <View style={styles.front} />
      <View style={styles.row}>
        {products.map((one) => {
          const off = down.includes(one.id);
          return (
            <Pressable
              key={one.id}
              role="checkbox"
              aria-checked={off}
              aria-label={`${one.name}, used`}
              onPress={() => onUse(one.id)}
              style={({ pressed }) => [styles.label, pressed && { opacity: 0.6 }]}
            >
              <View style={[styles.mark, off && styles.marked]}>
                {off && <Check size={18} strokeWidth={2.4} color={colors.white} />}
              </View>
              <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                {one.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

type StandingProps = { one: Product; away: boolean; tall: number };

/** Lifts off the shelf and is gone; comes back from above. */
function Standing({ one, away, tall }: StandingProps) {
  const still = useReducedMotion();
  const at = useSharedValue(away ? 1 : 0);
  useEffect(() => {
    const to = away ? 1 : 0;
    at.set(
      still
        ? to
        : away
          ? withTiming(1, { duration: 320, easing: Easing.inOut(Easing.quad) })
          : withSpring(0, { stiffness: 210, damping: 21 }),
    );
  }, [away, still, at]);
  const lift = useAnimatedStyle(() => ({
    opacity: 1 - Math.min(Math.max(at.get(), 0), 1),
    transform: [{ translateY: -Math.max(at.get(), 0) * 26 }, { rotate: `${at.get() * 4}deg` }],
  }));
  if (one.picture.kind !== "cutout") return null;
  return (
    <Animated.View style={lift}>
      <Bottle picture={one.picture} height={tall * one.picture.scale} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", paddingHorizontal: 12 },
  place: { flex: 1, justifyContent: "flex-end" },
  board: { height: 7, backgroundColor: colors.white },
  front: { height: 8, backgroundColor: colors.edge },
  label: { flex: 1, alignItems: "center", gap: 8, paddingHorizontal: 4, paddingTop: 14 },
  mark: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: colors.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  marked: { borderColor: colors.amber, backgroundColor: colors.amber },
  name: {
    ...tight,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    color: colors.ink,
  },
});
