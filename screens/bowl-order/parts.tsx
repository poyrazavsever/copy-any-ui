import { Image } from "expo-image";
import { Minus, Plus } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Dish } from "./data";
import { colors, fonts, tight } from "./theme";

/** A whole round plate with a soft shadow under it. */
export function Plate({ dish, size }: { dish: Dish; size: number }) {
  return (
    <View style={[styles.plate, { width: size, height: size, borderRadius: size / 2 }]}>
      <Image
        source={dish.picture}
        alt=""
        contentFit="cover"
        style={{ width: size, height: size }}
      />
    </View>
  );
}

type StepperProps = {
  count: number;
  /** What is counted, for people who can't see the plate. */
  name: string;
  least?: number;
  onLess: () => void;
  onMore: () => void;
};

/** Minus, a number, plus. With nothing chosen yet it is only the plus. */
export function Stepper({ count, name, least = 0, onLess, onMore }: StepperProps) {
  const empty = count === 0;
  return (
    <View style={styles.stepper}>
      {!empty && (
        <>
          <Pressable
            role="button"
            aria-label={`One less ${name}`}
            aria-disabled={count <= least}
            disabled={count <= least}
            onPress={onLess}
            style={({ pressed }) => [
              styles.round,
              count <= least && { opacity: 0.4 },
              pressed && { opacity: 0.6 },
            ]}
          >
            <Minus size={20} strokeWidth={2.4} color={colors.leaf} />
          </Pressable>
          <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.count}>
            {count}
          </Text>
        </>
      )}
      <Pressable
        role="button"
        aria-label={`Add ${name}`}
        onPress={onMore}
        style={({ pressed }) => [styles.round, styles.more, pressed && { opacity: 0.8 }]}
      >
        <Plus size={20} strokeWidth={2.4} color={colors.onLeaf} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  plate: { boxShadow: "0px 14px 28px rgba(31, 43, 28, 0.22)" },
  stepper: { flexDirection: "row", alignItems: "center", gap: 4 },
  round: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.tint,
    borderRadius: 23,
  },
  more: { backgroundColor: colors.leaf },
  count: {
    ...tight,
    minWidth: 32,
    fontFamily: fonts.bold,
    fontSize: 18,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
});
