import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { colors, fonts, tight } from "./theme";

/** A car from above, looking up. Three shapes are enough at this size. */
export function Car({ length, paint }: { length: number; paint: string }) {
  const dark = paint === "#17191B";
  const glass = dark ? "#596067" : colors.ink;
  return (
    <Svg aria-hidden width={length * 0.48} height={length} viewBox="0 0 48 100">
      <Rect x={1} y={27} width={46} height={6} rx={3} fill={paint} />
      <Rect x={4} y={1} width={40} height={98} rx={13} fill={paint} />
      <Path d="M8.5 37Q24 27 39.5 37L36 49H12Z" fill={glass} />
      <Path d="M12.5 78H35.500L38 88Q24 93 10 88Z" fill={glass} />
      <Path d="M8 42L10.5 51V74L8 84Z M40 42L37.5 51V74L40 84Z" fill={glass} />
    </Svg>
  );
}

type IconProps = { icon: LucideIcon; label: string; ground?: string; onPress: () => void };

export function IconButton({ icon: Icon, label, ground = colors.white, onPress }: IconProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.icon,
        { backgroundColor: ground },
        pressed && { opacity: 0.7 },
      ]}
    >
      <Icon size={24} strokeWidth={2.6} color={colors.ink} />
    </Pressable>
  );
}

type ButtonProps = {
  word: string;
  look?: "yellow" | "ink" | "line";
  off?: boolean;
  onPress: () => void;
};

export function BigButton({ word, look = "yellow", off = false, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        off ? styles.off : styles[look],
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.15}
        style={[styles.word, (off || look === "ink") && { color: colors.white }]}
      >
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  button: {
    flex: 1,
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
    paddingVertical: 8,
    borderRadius: 8,
  },
  yellow: { backgroundColor: colors.yellow },
  ink: { backgroundColor: colors.ink },
  line: { borderWidth: 2.5, borderColor: colors.ink },
  off: { backgroundColor: colors.asphalt },
  word: {
    ...tight,
    fontFamily: fonts.road,
    fontSize: 24,
    letterSpacing: 0.2,
    textAlign: "center",
    color: colors.ink,
  },
});
