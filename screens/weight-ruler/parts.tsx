import { ArrowLeft, type LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

const STEPS = [1, 2, 3];

type StepProps = {
  step: number;
  title: string;
  help: string;
  action: string;
  onAction: () => void;
  onBack?: () => void;
  children: ReactNode;
};

/** The frame of every step: progress, question, one line of help, and the button at the bottom. */
export function Step({ step, title, help, action, onAction, onBack, children }: StepProps) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.098, 42);
  return (
    <View style={styles.page}>
      <View style={[styles.bar, { paddingTop: insets.top + 8 }]}>
        {onBack && (
          <Pressable
            role="button"
            aria-label="Back"
            onPress={onBack}
            style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
          >
            <ArrowLeft size={26} color={colors.text} />
          </Pressable>
        )}
        <View
          role="progressbar"
          aria-label={`Step ${step} of ${STEPS.length}`}
          aria-valuemin={0}
          aria-valuemax={STEPS.length}
          aria-valuenow={step}
          style={styles.segments}
        >
          {STEPS.map((one) => (
            <View key={one} style={[styles.segment, one <= step && styles.passed]} />
          ))}
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.grow}>
        <View style={[styles.words, { paddingTop: height < 640 ? 8 : 22 }]}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.2}
            style={[styles.title, { fontSize: size, lineHeight: size * 1.18 }]}
          >
            {title}
          </Text>
          <Text aria-live="polite" maxFontSizeMultiplier={1.4} style={styles.help}>
            {help}
          </Text>
        </View>
        {children}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <Pressable
          role="button"
          onPress={onAction}
          style={({ pressed }) => [styles.next, pressed && { opacity: 0.85 }]}
        >
          <Text maxFontSizeMultiplier={1.4} style={styles.nextWord}>
            {action}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

type SwitchProps<Unit extends string> = {
  units: { id: Unit; name: string }[];
  unit: Unit;
  onUnit: (unit: Unit) => void;
};

export function UnitSwitch<Unit extends string>({ units, unit, onUnit }: SwitchProps<Unit>) {
  return (
    <View role="radiogroup" aria-label="Unit" style={styles.switch}>
      {units.map(({ id, name }) => (
        <Pressable
          key={id}
          role="radio"
          aria-label={name}
          aria-checked={id === unit}
          onPress={() => onUnit(id)}
          style={[styles.unit, id === unit && styles.unitOn]}
        >
          <Text
            maxFontSizeMultiplier={1.2}
            style={[styles.unitWord, id === unit && { color: colors.onViolet }]}
          >
            {id}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

type NudgeProps = { label: string; Icon: LucideIcon; onPress: () => void };

/** Moves the ruler by one mark. */
export function Nudge({ label, Icon, onPress }: NudgeProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.nudge, pressed && { opacity: 0.5 }]}
    >
      <Icon size={24} strokeWidth={2.4} color={colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.lavender },
  bar: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 24 },
  back: { width: 44, height: 44, marginLeft: -10, alignItems: "center", justifyContent: "center" },
  segments: { flex: 1, height: 44, flexDirection: "row", alignItems: "center", gap: 6 },
  segment: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.track },
  passed: { backgroundColor: colors.violet },
  grow: { flexGrow: 1 },
  words: { gap: 6, paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -1.2, color: colors.text },
  help: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  foot: { paddingTop: 16, paddingHorizontal: 24 },
  next: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.violet,
    borderRadius: 20,
  },
  nextWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.onViolet },
  switch: {
    alignSelf: "flex-start",
    flexDirection: "row",
    padding: 4,
    backgroundColor: colors.pale,
    borderRadius: 18,
  },
  unit: {
    minWidth: 58,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
  },
  unitOn: { backgroundColor: colors.violet },
  unitWord: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.text },
  nudge: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.pale,
    borderRadius: 18,
  },
});
