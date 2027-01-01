import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { euros } from "./data";
import { colors, fonts, tight } from "./theme";

type FootProps = { price: number; note: string; word: string; off?: boolean; onPress: () => void };

/** What it costs on the left, the next step on the right. */
export function Foot({ price, note, word, off, onPress }: FootProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
      <View>
        <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.price}>
          {euros(price)}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.note}>
          {note}
        </Text>
      </View>
      <Pressable
        role="button"
        aria-disabled={off}
        disabled={off}
        onPress={onPress}
        style={({ pressed }) => [styles.button, (pressed || off) && { opacity: off ? 0.55 : 0.85 }]}
      >
        <Text maxFontSizeMultiplier={1.2} style={styles.word}>
          {word}
        </Text>
      </Pressable>
    </View>
  );
}

export function Back({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
    >
      <ArrowLeft size={24} strokeWidth={2.8} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  foot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    paddingTop: 10,
    paddingHorizontal: 20,
  },
  price: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 27,
    lineHeight: 32,
    color: colors.ink,
  },
  note: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  button: {
    flex: 1,
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: colors.denim,
    borderRadius: 30,
  },
  word: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 18,
    textAlign: "center",
    color: colors.white,
  },
  back: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: -12,
  },
});
