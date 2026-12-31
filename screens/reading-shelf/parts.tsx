import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

export function Back({ color, onPress }: { color: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={26} color={color} />
    </Pressable>
  );
}

type MainProps = { label: string; dark?: boolean; onPress: () => void };

export function Main({ label, dark, onPress }: MainProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.main,
        dark && { backgroundColor: colors.ink },
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.4} style={[styles.word, dark && { color: colors.paper }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: { width: 44, height: 44, marginLeft: -10, alignItems: "center", justifyContent: "center" },
  main: {
    minHeight: 58,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.coral,
    borderRadius: 4,
  },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
});
