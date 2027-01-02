import { Check } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, DRIFT } from "./data";
import { Dial, type Plan } from "./dial";
import { colors, fonts, tight } from "./theme";

type Props = {
  plan: Plan;
  onPlan: (plan: Plan) => void;
  alarm: boolean;
  onAlarm: (on: boolean) => void;
};

export function EveningPage({ plan, onPlan, alarm, onAlarm }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const big = Math.min(108, width * 0.26, height * 0.125);
  const bed = clock(plan.up - plan.hours * 60 - DRIFT);

  return (
    <View style={styles.fill}>
      <ScrollView
        alwaysBounceVertical={false}
        contentContainerStyle={[styles.page, { paddingTop: insets.top + 12 }]}
      >
        <View role="heading" aria-label={`Lie down at ${bed}`} aria-live="polite">
          <Text maxFontSizeMultiplier={1.2} style={styles.lie}>
            Lie down at
          </Text>
          <Text
            maxFontSizeMultiplier={1}
            style={[styles.bed, { fontSize: big, lineHeight: big * 1.1 }]}
          >
            {bed}
          </Text>
        </View>
        <Text maxFontSizeMultiplier={1.3} style={styles.why}>
          {DRIFT} minutes to drift off, {plan.hours} hours asleep.
        </Text>
        <View style={styles.dial}>
          <Dial
            size={Math.min(width - 48, height * 0.43, height - 338, 400)}
            plan={plan}
            onPlan={onPlan}
          />
        </View>
      </ScrollView>

      <View style={styles.foot}>
        <Pressable
          role="button"
          aria-label={alarm ? `Alarm set for ${clock(plan.up)}. Turn it off` : undefined}
          onPress={() => onAlarm(!alarm)}
          style={({ pressed }) => [styles.button, alarm && styles.set, pressed && styles.pressed]}
        >
          {alarm && <Check size={22} strokeWidth={3} color={colors.pale} />}
          <Text maxFontSizeMultiplier={1.2} style={[styles.press, alarm && { color: colors.pale }]}>
            {alarm ? `Alarm set for ${clock(plan.up)}` : `Wake me at ${clock(plan.up)}`}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { flexGrow: 1, paddingHorizontal: 24 },
  lie: { ...tight, fontFamily: fonts.bold, fontSize: 26, lineHeight: 32, color: colors.pale },
  bed: {
    ...tight,
    fontFamily: fonts.bold,
    letterSpacing: -3,
    fontVariant: ["tabular-nums"],
    color: colors.moon,
  },
  why: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.paleSoft },
  dial: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingVertical: 12 },
  foot: { paddingHorizontal: 24, paddingVertical: 8 },
  button: {
    minHeight: 58,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 29,
    borderWidth: 2,
    borderColor: colors.pale,
    backgroundColor: colors.pale,
  },
  set: { backgroundColor: "transparent" },
  pressed: { transform: [{ scale: 0.98 }] },
  press: { ...tight, fontFamily: fonts.bold, fontSize: 19, lineHeight: 26, color: colors.ink },
});
