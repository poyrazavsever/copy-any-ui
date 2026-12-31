import { Check } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import type { Medicine } from "./data";
import { Pill } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { medicine: Medicine; taken: boolean; onPress: () => void };

/** One dose. A tap anywhere fills the whole row with navy, from the left. */
export function Dose({ medicine, taken, onPress }: Props) {
  const still = useReducedMotion();
  const [wide, setWide] = useState(400);
  const full = useSharedValue(taken ? 1 : 0);

  useEffect(() => {
    const to = taken ? 1 : 0;
    full.set(still ? to : withTiming(to, { duration: 420, easing: Easing.inOut(Easing.cubic) }));
  }, [taken, still, full]);

  // The navy layer slides in while its words slide the other way, so the words stand still.
  const layer = useAnimatedStyle(() => ({ transform: [{ translateX: (full.get() - 1) * wide }] }));
  const inside = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - full.get()) * wide }] }));

  return (
    <Pressable
      role="checkbox"
      aria-checked={taken}
      aria-label={`${medicine.name}, ${medicine.amount}`}
      onLayout={(event) => setWide(event.nativeEvent.layout.width)}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { transform: [{ scale: 0.985 }] }]}
    >
      <Words medicine={medicine} />
      <Animated.View aria-hidden style={[StyleSheet.absoluteFill, styles.layer, layer]}>
        <Animated.View style={[StyleSheet.absoluteFill, inside]}>
          <Words medicine={medicine} done />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

function Words({ medicine, done }: { medicine: Medicine; done?: boolean }) {
  return (
    <View style={styles.words}>
      <View style={styles.tile}>
        <Pill shape={medicine.shape} color={medicine.color} size={42} />
      </View>
      <View style={styles.text}>
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
          style={[styles.name, done && { color: colors.white }]}
        >
          {medicine.name}
        </Text>
        <Text
          maxFontSizeMultiplier={1.3}
          style={[styles.amount, done && { color: colors.skyDeep }]}
        >
          {medicine.amount}
        </Text>
      </View>
      <View style={[styles.box, done && styles.boxDone]}>
        {done && <Check size={22} strokeWidth={3.6} color={colors.navy} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { overflow: "hidden", minHeight: 76, backgroundColor: colors.white, borderRadius: 22 },
  layer: { overflow: "hidden", backgroundColor: colors.navy },
  words: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 9,
    paddingLeft: 9,
    paddingRight: 16,
  },
  tile: {
    width: 58,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sky,
    borderRadius: 14,
  },
  text: { flex: 1 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 22, lineHeight: 28, color: colors.navy },
  amount: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 21, color: colors.muted },
  box: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: colors.muted,
    borderRadius: 18,
  },
  boxDone: { backgroundColor: colors.white, borderColor: colors.white },
});
