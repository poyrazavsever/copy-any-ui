import { Image } from "expo-image";
import { ArrowLeft, type LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Thing } from "./data";
import { colors, fonts, tight } from "./theme";

/** A cut-out stands on its colour with room around it, a photo fills the frame. */
export function Picture({ thing, room }: { thing: Thing; room: number }) {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: thing.ground ?? colors.mist }]}>
      <Image
        source={thing.picture}
        alt=""
        contentFit={thing.ground ? "contain" : "cover"}
        style={{ flex: 1, margin: thing.ground ? room : 0 }}
      />
    </View>
  );
}

type RoundProps = { label: string; icon?: LucideIcon; onPress: () => void };

export function Round({ label, icon: Icon = ArrowLeft, onPress }: RoundProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.round, pressed && { opacity: 0.6 }]}
    >
      <Icon size={24} strokeWidth={2.3} color={colors.ink} />
    </Pressable>
  );
}

type MainProps = { label: string; quiet?: boolean; off?: boolean; onPress: () => void };

export function Main({ label, quiet, off, onPress }: MainProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.main,
        (quiet || off) && { backgroundColor: colors.mist },
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.3}
        style={[styles.word, quiet && { color: colors.ink }, off && { color: colors.muted }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  round: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  main: {
    minHeight: 58,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bottle,
  },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.white },
});
