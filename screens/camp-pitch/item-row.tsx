import { Check } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import type { Item } from "./items";
import { colors, fonts, tight } from "./theme";

type Props = {
  item: Item;
  many: number;
  packed: boolean;
  lent: boolean;
  onPack: () => void;
  onLend: () => void;
};

export function ItemRow({ item, many, packed, lent, onPack, onLend }: Props) {
  const still = useReducedMotion();
  const at = useSharedValue(packed ? 1 : 0);
  useEffect(() => {
    at.set(still ? Number(packed) : withTiming(Number(packed), { duration: 160 }));
  }, [packed, still, at]);
  const fill = useAnimatedStyle(() => ({
    opacity: at.get(),
    transform: [{ scale: 0.5 + at.get() * 0.5 }],
  }));
  const quiet = packed || lent;

  return (
    <View style={styles.row}>
      <Pressable
        role="checkbox"
        aria-checked={packed}
        aria-disabled={lent}
        disabled={lent}
        aria-label={`${item.name}, ${many}`}
        onPress={onPack}
        style={({ pressed }) => [styles.item, pressed && { opacity: 0.6 }]}
      >
        <View style={[styles.box, lent && { borderColor: colors.grassDeep }]}>
          <Animated.View style={[styles.tick, fill]}>
            <Check size={20} strokeWidth={3.4} color={colors.paper} />
          </Animated.View>
        </View>
        <Text maxFontSizeMultiplier={1.25} style={[styles.name, quiet && { color: colors.muted }]}>
          {item.name}
        </Text>
        {many > 1 && (
          <Text
            maxFontSizeMultiplier={1.25}
            style={[styles.many, quiet && { color: colors.muted }]}
          >
            {many}
          </Text>
        )}
      </Pressable>
      {item.hut && (
        <Pressable
          role="switch"
          aria-checked={lent}
          aria-label={`Borrow the ${item.name.toLowerCase()} at the hut`}
          onPress={onLend}
          style={[styles.lend, lent && { backgroundColor: colors.orange }]}
        >
          <Text maxFontSizeMultiplier={1.1} style={styles.lendWord}>
            {lent ? "At the hut" : "Borrow"}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginHorizontal: 20,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.grass,
  },
  item: { flex: 1, minHeight: 56, flexDirection: "row", alignItems: "center", gap: 14 },
  box: { width: 30, height: 30, borderWidth: 2.5, borderColor: colors.pine, borderRadius: 5 },
  tick: {
    ...StyleSheet.absoluteFill,
    margin: -2.5,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.pine,
    borderRadius: 5,
  },
  name: { ...tight, flexShrink: 1, fontFamily: fonts.strong, fontSize: 20, color: colors.pine },
  many: { ...tight, fontFamily: fonts.body, fontSize: 20, color: colors.pine },
  lend: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 12,
    backgroundColor: colors.grass,
    borderRadius: 6,
  },
  lendWord: { ...tight, fontFamily: fonts.strong, fontSize: 15, color: colors.pine },
});
