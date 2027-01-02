import { ArrowLeft } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

export function Back({ color, onPress }: { color: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={25} strokeWidth={1.6} color={color} />
    </Pressable>
  );
}

type MainProps = { label: string; tone?: "cherry" | "straw" | "line"; onPress: () => void };

export function Main({ label, tone = "cherry", onPress }: MainProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.main, styles[tone], pressed && { opacity: 0.8 }]}
    >
      <Text
        maxFontSizeMultiplier={1.4}
        style={[styles.word, { color: tone === "straw" ? colors.ink : colors.white }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/** Keeps the main button in reach while the page above it scrolls. */
export function Foot({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  back: { width: 44, height: 44, marginLeft: -10, alignItems: "center", justifyContent: "center" },
  foot: { paddingHorizontal: 24, paddingTop: 10 },
  main: {
    minHeight: 54,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 27,
  },
  cherry: { backgroundColor: colors.cherry },
  straw: { backgroundColor: colors.straw },
  line: { borderWidth: 1, borderColor: colors.onCherryQuiet },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 17 },
});
