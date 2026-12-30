import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, tight } from "./theme";

/** The price tag, the same on the map and in the list. The chosen home has the filled one. */
export function Tag({ price, chosen }: { price: number; chosen: boolean }) {
  const fill = { backgroundColor: chosen ? colors.terracotta : colors.cream };
  return (
    <View style={styles.tag}>
      <View style={[styles.tail, fill]} />
      <View style={[styles.pill, fill]}>
        <Text
          maxFontSizeMultiplier={1.1}
          style={[styles.price, { color: chosen ? colors.onTerracotta : colors.ink }]}
        >
          €{price}
        </Text>
      </View>
    </View>
  );
}

export function Back({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.7 }]}
    >
      <ArrowLeft size={22} strokeWidth={2.2} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tag: { alignItems: "center", paddingBottom: 6 },
  pill: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  tail: {
    position: "absolute",
    bottom: 1,
    width: 14,
    height: 14,
    borderRadius: 3,
    transform: [{ rotate: "45deg" }],
  },
  price: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24 },
  back: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cream,
    borderRadius: 24,
  },
});
