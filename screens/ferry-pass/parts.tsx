import { ArrowLeft } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; light?: boolean; onPress: () => void };

export function BigButton({ word, light = false, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        light && { backgroundColor: colors.white },
        pressed && { opacity: 0.82 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[styles.word, light && { color: colors.ink }]}>
        {word}
      </Text>
    </Pressable>
  );
}

/** Back on the left and one quiet line next to it. */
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
    <View style={styles.top}>
      <Pressable
        role="button"
        aria-label="Back"
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
      >
        <ArrowLeft size={26} strokeWidth={2.4} color={color} />
      </Pressable>
      <Text style={[styles.title, { color }]}>{title}</Text>
    </View>
  );
}

/** Stays at the bottom while the page scrolls. */
export function Footer({ ground, children }: { ground: string; children: ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View
      style={[styles.footer, { backgroundColor: ground, paddingBottom: Math.max(bottom, 16) + 4 }]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 30,
    backgroundColor: colors.buoy,
  },
  word: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 18,
    lineHeight: 24,
    textAlign: "center",
    color: colors.white,
  },
  top: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 12 },
  back: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  title: { ...tight, flex: 1, fontFamily: fonts.strong, fontSize: 16, lineHeight: 22 },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
});
