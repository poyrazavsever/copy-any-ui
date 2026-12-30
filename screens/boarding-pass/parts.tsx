import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, tight } from "./theme";

/** Back arrow and the name of the page. */
export function TopBar({
  title,
  color,
  onBack,
}: {
  title: string;
  color: string;
  onBack: () => void;
}) {
  return (
    <View style={styles.bar}>
      <Pressable
        role="button"
        aria-label="Back"
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
      >
        <ArrowLeft size={24} color={color} />
      </Pressable>
      <Text role="heading" maxFontSizeMultiplier={1.3} style={[styles.title, { color }]}>
        {title}
      </Text>
    </View>
  );
}

type MainProps = { label: string; light?: boolean; onPress: () => void };

export function Main({ label, light, onPress }: MainProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.main,
        light && { backgroundColor: colors.white },
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[styles.word, light && { color: colors.ink }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 48, paddingHorizontal: 14 },
  back: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  title: { ...tight, flex: 1, fontFamily: fonts.medium, fontSize: 18 },
  main: {
    minHeight: 60,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.violet,
    borderRadius: 20,
  },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.white },
});
