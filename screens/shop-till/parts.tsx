import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; off?: boolean; onPress: () => void };

export function Button({ word, off, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        off && { backgroundColor: colors.greenLight },
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.15} style={[styles.word, off && { color: colors.onGreen }]}>
        {word}
      </Text>
    </Pressable>
  );
}

export function Head({
  title,
  light,
  onBack,
}: {
  title: string;
  light?: boolean;
  onBack: () => void;
}) {
  const color = light ? colors.white : colors.ink;
  return (
    <View style={styles.head}>
      <Pressable
        role="button"
        aria-label="Back"
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
      >
        <ArrowLeft size={26} strokeWidth={2.6} color={color} />
      </Pressable>
      <Text role="heading" maxFontSizeMultiplier={1.15} style={[styles.title, { color }]}>
        {title}
      </Text>
    </View>
  );
}

const LOOK: Record<number, [width: number, ground: string]> = {
  5000: [112, "#FFC59A"],
  2000: [104, "#9FD2B8"],
  1000: [96, "#FFB0CD"],
  500: [88, "#D9E6DD"],
  200: [60, colors.gold],
  100: [54, colors.gold],
  50: [50, "#E0B25A"],
  20: [45, "#E0B25A"],
  10: [40, "#E0B25A"],
};

/** One note or coin, drawn plainly with its number. */
export function Money({ value, scale = 1 }: { value: number; scale?: number }) {
  const [width, ground] = LOOK[value] ?? [50, colors.silver];
  const note = value >= 500;
  const size = { width: width * scale, height: (note ? 58 : width) * scale };
  return (
    <View
      style={[
        styles.money,
        size,
        { backgroundColor: ground, borderRadius: note ? 5 : width },
        !note && { borderWidth: 4, borderColor: value >= 100 ? colors.silver : "#C9983E" },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1}
        style={[styles.value, { fontSize: (note ? 24 : value >= 100 ? 21 : 16) * scale }]}
      >
        {value >= 100 ? value / 100 : value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 64,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: colors.pink,
    borderRadius: 10,
  },
  word: { ...tight, fontFamily: fonts.heavy, fontSize: 21, color: colors.white },
  head: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16 },
  back: { width: 46, height: 48, justifyContent: "center" },
  title: { ...tight, fontFamily: fonts.strong, fontSize: 19 },
  money: { alignItems: "center", justifyContent: "center" },
  value: { ...tight, fontFamily: fonts.heavy, color: colors.ink },
});
