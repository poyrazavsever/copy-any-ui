import { Check, Minus, Plus } from "lucide-react-native";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { colors, fonts, tight } from "./theme";
import { STEP } from "./time";

type TimeRowProps = { label: string; time: string; height: number; onStep: (by: number) => void };

export function TimeRow({ label, time, height, onStep }: TimeRowProps) {
  return (
    <View style={[styles.row, { minHeight: height }]}>
      <Text maxFontSizeMultiplier={1.3} style={styles.label}>
        {label}
      </Text>
      <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.time}>
        {time}
      </Text>
      <StepButton label={`${label} ${STEP} minutes earlier`} onPress={() => onStep(-STEP)}>
        <Minus size={22} strokeWidth={2.4} color={colors.words} />
      </StepButton>
      <StepButton label={`${label} ${STEP} minutes later`} onPress={() => onStep(STEP)}>
        <Plus size={22} strokeWidth={2.4} color={colors.words} />
      </StepButton>
    </View>
  );
}

type StepButtonProps = { label: string; onPress: () => void; children: React.ReactNode };

function StepButton({ label, onPress, children }: StepButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.step, pressed && { backgroundColor: colors.night }]}
    >
      {children}
    </Pressable>
  );
}

type DaysProps = { days: readonly string[]; on: string[]; onToggle: (day: string) => void };

export function Days({ days, on, onToggle }: DaysProps) {
  const { width } = useWindowDimensions();
  return (
    <View
      role="group"
      aria-label="Repeat on"
      style={[styles.days, width < 350 && styles.daysNarrow]}
    >
      {days.map((day) => {
        const chosen = on.includes(day);
        return (
          <Pressable
            key={day}
            role="checkbox"
            aria-checked={chosen}
            aria-label={day}
            onPress={() => onToggle(day)}
            style={({ pressed }) => [styles.day, pressed && { opacity: 0.6 }]}
          >
            <View style={[styles.disc, chosen && styles.discOn]}>
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.letter, chosen && { color: colors.ink }]}
              >
                {day[0]}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

type AlarmButtonProps = { time: string; set: boolean; onPress: () => void };

/** Yellow asks for it; once set it goes quiet and says the time. Pressing again takes the alarm off. */
export function AlarmButton({ time, set, onPress }: AlarmButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={set ? `Alarm set for ${time}. Turn it off` : "Set alarm"}
      onPress={onPress}
      style={({ pressed }) => [styles.alarm, set && styles.alarmSet, pressed && { opacity: 0.75 }]}
    >
      {set && <Check size={24} strokeWidth={2.8} color={colors.sun} />}
      <Text
        aria-live="polite"
        maxFontSizeMultiplier={1.3}
        style={[styles.alarmWord, set && { color: colors.sun }]}
      >
        {set ? `Alarm set for ${time}` : "Set alarm"}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  label: { ...tight, width: 56, fontFamily: fonts.body, fontSize: 22, color: colors.muted },
  time: {
    ...tight,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 34,
    letterSpacing: -0.6,
    fontVariant: ["tabular-nums"],
    color: colors.words,
  },
  step: {
    width: 56,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.track,
    borderRadius: 22,
  },
  days: { flexDirection: "row", marginHorizontal: -10 },
  /** Seven targets of 44 need nearly all of a 320 wide phone. */
  daysNarrow: { marginHorizontal: -20 },
  day: { flex: 1, height: 48, alignItems: "center", justifyContent: "center" },
  disc: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
  },
  discOn: { backgroundColor: colors.night },
  letter: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.muted },
  alarm: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 64,
    backgroundColor: colors.sun,
    borderWidth: 2,
    borderColor: colors.sun,
    borderRadius: 32,
  },
  alarmSet: { backgroundColor: colors.background },
  alarmWord: { ...tight, fontFamily: fonts.bold, fontSize: 21, color: colors.ink },
});
