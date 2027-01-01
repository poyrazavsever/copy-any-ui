import { CableCar } from "lucide-react-native";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { GRADE } from "./data";
import { colors, fonts, tight } from "./theme";
import type { Step } from "./way";

type Props = { steps: Step[]; lit: number; low: boolean };

/** The steps in a row; each wakes up when its line on the mountain is drawn. */
export function WaySteps({ steps, lit, low }: Props) {
  return (
    <ScrollView
      horizontal
      tabIndex={0}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.row, low && { paddingVertical: 8 }]}
    >
      {steps.map((step, index) => {
        const on = index < lit;
        const color = step.kind === "run" ? GRADE[step.run.grade] : colors.deep;
        return (
          <View key={`${step.from}-${step.to}`} style={styles.step}>
            <View style={[styles.disc, { backgroundColor: on ? color : colors.line }]}>
              {step.kind === "run" ? (
                <Text
                  maxFontSizeMultiplier={1}
                  style={[styles.number, !on && { color: colors.muted }]}
                >
                  {step.run.number}
                </Text>
              ) : (
                <CableCar size={20} strokeWidth={2.2} color={on ? colors.snow : colors.muted} />
              )}
            </View>
            <View>
              <Text
                maxFontSizeMultiplier={1.15}
                style={[styles.name, !on && { color: colors.muted }]}
              >
                {step.kind === "run" ? step.run.name : step.lift.name}
              </Text>
              <Text maxFontSizeMultiplier={1.15} style={styles.minutes}>
                {step.minutes} min
              </Text>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 20, paddingHorizontal: 20, paddingVertical: 12 },
  step: { flexDirection: "row", alignItems: "center", gap: 9 },
  disc: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 19,
  },
  number: { ...tight, fontFamily: fonts.heavy, fontSize: 22, color: colors.snow },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 20, lineHeight: 23, color: colors.deep },
  minutes: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 21, color: colors.muted },
});
