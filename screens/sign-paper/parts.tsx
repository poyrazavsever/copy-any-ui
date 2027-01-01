import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { Signature } from "./data";
import { colors, fonts, tight } from "./theme";

type ButtonProps = {
  word: string;
  look?: "blue" | "line" | "bare";
  off?: boolean;
  onPress: () => void;
};

export function Button({ word, look = "blue", off, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[look],
        off && { backgroundColor: colors.line, borderColor: colors.line },
        pressed && { opacity: 0.75 },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.15}
        style={[
          styles.word,
          look !== "blue" && { color: colors.blue },
          off && { color: colors.muted },
        ]}
      >
        {word}
      </Text>
    </Pressable>
  );
}

export function Back({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={24} strokeWidth={1.8} color={colors.ink} />
    </Pressable>
  );
}

type WrittenProps = { signature: Signature; width: number; height: number };

/** A finished signature, drawn or typed. It stands on the lower left of its room. */
export function Written({ signature, width, height }: WrittenProps) {
  if (signature.typed)
    return (
      <View style={[styles.typed, { width, height }]}>
        <Text maxFontSizeMultiplier={1} style={[styles.letters, { fontSize: width * 0.19 }]}>
          {signature.typed}
        </Text>
      </View>
    );
  return (
    <Svg
      aria-hidden
      width={width}
      height={height}
      viewBox={signature.box.join(" ")}
      preserveAspectRatio="xMinYMax meet"
    >
      {signature.strokes.map((stroke) => (
        <Path key={stroke.slice(0, 60)} d={stroke} fill={colors.blue} />
      ))}
    </Svg>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 22,
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: colors.blue,
  },
  blue: { backgroundColor: colors.blue },
  line: {},
  bare: { borderColor: "transparent", paddingHorizontal: 8 },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.white },
  back: { width: 48, height: 48, justifyContent: "center" },
  typed: { justifyContent: "flex-end" },
  letters: { ...tight, fontFamily: fonts.paperTyped, color: colors.blue },
});
