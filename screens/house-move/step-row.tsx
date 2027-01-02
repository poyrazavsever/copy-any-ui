import { Pressable, StyleSheet, Text } from "react-native";
import type { Step } from "./packing";
import { colors, fonts, tight } from "./theme";

type StepRowProps = {
  step: Step;
  place: number;
  behind: number;
  state: "in" | "now" | "waiting";
  onPress: () => void;
};

const INKS = { in: colors.white, now: colors.yellow, waiting: colors.onInk };

/** One step of the loading. Tap it to see the lorry as it is after this step. */
export function StepRow({ step, place, behind, state, onPress }: StepRowProps) {
  const color = INKS[state];
  const some = step.things.length > 1 ? `${behind} stay behind` : "Stays behind";
  return (
    <Pressable
      role="button"
      aria-label={`Step ${place}: ${step.name}, ${step.kg} kilos${behind ? `. ${some}` : ""}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[styles.place, { color }]}>
        {place}
      </Text>
      <Text maxFontSizeMultiplier={1.4} style={[styles.name, { color }]}>
        {step.name}
      </Text>
      <Text maxFontSizeMultiplier={1.4} style={[styles.kg, behind > 0 && styles.behind]}>
        {behind > 0 ? some : `${step.kg} kg`}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 46, flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 6 },
  place: { ...tight, minWidth: 22, fontFamily: fonts.bold, fontSize: 18 },
  name: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 18 },
  kg: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.onInk },
  behind: { color: colors.yellow },
});
