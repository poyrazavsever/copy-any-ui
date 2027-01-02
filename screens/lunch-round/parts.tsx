import { Image } from "expo-image";
import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Dish } from "./data";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; white?: boolean; onPress: () => void };

/** The main action of a page: tomato on white, white on the coloured table. */
export function Button({ word, white, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        white && { backgroundColor: colors.white },
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      <Text maxFontSizeMultiplier={1.2} style={[styles.word, white && { color: colors.ink }]}>
        {word}
      </Text>
    </Pressable>
  );
}

type BackProps = { label: string; color?: string; onPress: () => void };

export function Back({ label, color = colors.ink, onPress }: BackProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={28} strokeWidth={2.6} color={color} />
    </Pressable>
  );
}

export function Plate({ dish, size }: { dish: Dish; size: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        boxShadow: `0 ${size * 0.04}px ${size * 0.09}px rgba(38, 42, 18, 0.24)`,
      }}
    >
      <Image alt="" source={dish.picture} style={StyleSheet.absoluteFill} />
    </View>
  );
}

type TableProps = { width: number; color: string; top?: number; bottom?: number };

/** How round the table is, against the width of the screen. */
export const ROUND = 1.15;
/** How much lower the table is at the sides of the screen than in the middle, against the width. */
export const FALL = ROUND - Math.sqrt(ROUND * ROUND - 0.25);

/** The round table they all eat at. Only its edge shows: give the height of its top or its bottom. */
export function Table({ width, color, top, bottom }: TableProps) {
  const radius = width * ROUND;
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: width / 2 - radius,
        top: top ?? (bottom ?? 0) - radius * 2,
        width: radius * 2,
        height: radius * 2,
        borderRadius: radius,
        backgroundColor: color,
      }}
    />
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colors.tomato,
  },
  word: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 18,
    textAlign: "center",
    color: colors.white,
  },
  back: { width: 48, height: 48, marginLeft: -10, alignItems: "center", justifyContent: "center" },
});
