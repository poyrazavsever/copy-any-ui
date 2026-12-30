import { Minus, Plus } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { clock, STEP } from "./data";
import { colors, fonts, tight } from "./theme";

/** One end of the block in words, with a quarter of an hour less or more. */
export function Time({
  label,
  value,
  onStep,
}: {
  label: string;
  value: number;
  onStep: (by: number) => void;
}) {
  return (
    <View style={styles.time}>
      <IconButton label={`${label} earlier`} onPress={() => onStep(-STEP)}>
        <Minus size={20} strokeWidth={2.4} color={colors.aubergine} />
      </IconButton>
      <View style={styles.timeWords}>
        <Text maxFontSizeMultiplier={1.2} style={styles.label}>
          {label}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.clock}>
          {clock(value)}
        </Text>
      </View>
      <IconButton label={`${label} later`} onPress={() => onStep(STEP)}>
        <Plus size={20} strokeWidth={2.4} color={colors.aubergine} />
      </IconButton>
    </View>
  );
}

type IconProps = { label: string; onPress: () => void; children: ReactNode };

export function IconButton({ label, onPress, children }: IconProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.icon, pressed && { opacity: 0.4 }]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  icon: { width: 44, height: 48, alignItems: "center", justifyContent: "center" },
  time: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 68,
    paddingHorizontal: 2,
    backgroundColor: colors.tint,
    borderRadius: 22,
  },
  timeWords: { flexShrink: 1, alignItems: "center" },
  label: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 18, color: colors.muted },
  clock: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 21,
    lineHeight: 26,
    fontVariant: ["tabular-nums"],
    color: colors.aubergine,
  },
});
