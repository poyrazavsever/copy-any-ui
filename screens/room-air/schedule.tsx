import { ArrowLeft, Minus, Plus } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, type Part, SLOT, STEP, show } from "./data";
import { Day } from "./day";
import { colors, fonts, tight } from "./theme";

/** The shortest part must still be a good target for a thumb. */
const LOWEST_DAY = 24 * 22;

type Props = {
  day: Part[];
  current: number;
  onUntil: (index: number, to: number) => void;
  onDegrees: (index: number, to: number) => void;
  onBack: () => void;
};

export function SchedulePage({ day, current, onUntil, onDegrees, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [chosen, setChosen] = useState(current);
  const [tall, setTall] = useState(0);
  const part = day[chosen] ?? day[0];
  if (!part) return null;

  return (
    <View style={styles.page}>
      <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <Pressable
          role="button"
          aria-label="Back"
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
        >
          <ArrowLeft size={26} strokeWidth={2.2} color={colors.ink} />
        </Pressable>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          Every day
        </Text>
      </View>
      <ScrollView
        alwaysBounceVertical={false}
        onLayout={(event) => setTall(event.nativeEvent.layout.height)}
        contentContainerStyle={styles.content}
      >
        {tall > 0 && (
          <Day
            day={day}
            height={Math.max(LOWEST_DAY, tall - 24)}
            chosen={chosen}
            onChoose={setChosen}
            onUntil={onUntil}
          />
        )}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Stepper
          label={`${part.name} until`}
          value={clock(part.until)}
          less={`End ${part.name} earlier`}
          more={`End ${part.name} later`}
          onStep={(by) => onUntil(chosen, part.until + by * SLOT)}
        />
        <Stepper
          label="Temperature"
          value={`${show(part.degrees)}°`}
          less="Cooler"
          more="Warmer"
          onStep={(by) => onDegrees(chosen, part.degrees + by * STEP)}
        />
      </View>
    </View>
  );
}

type StepperProps = {
  label: string;
  value: string;
  less: string;
  more: string;
  onStep: (by: 1 | -1) => void;
};

function Stepper({ label, value, less, more, onStep }: StepperProps) {
  const button = (name: string, by: 1 | -1) => (
    <Pressable
      role="button"
      aria-label={name}
      onPress={() => onStep(by)}
      style={({ pressed }) => [styles.step, pressed && { backgroundColor: colors.line }]}
    >
      {by < 0 ? (
        <Minus size={22} strokeWidth={2.4} color={colors.ink} />
      ) : (
        <Plus size={22} strokeWidth={2.4} color={colors.ink} />
      )}
    </Pressable>
  );
  return (
    <View style={styles.stepper}>
      <Text maxFontSizeMultiplier={1.2} style={styles.label}>
        {label}
      </Text>
      {button(less, -1)}
      <Text aria-live="polite" maxFontSizeMultiplier={1.1} style={styles.value}>
        {value}
      </Text>
      {button(more, 1)}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  top: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12 },
  back: { width: 44, height: 48, alignItems: "center", justifyContent: "center" },
  title: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  content: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 10 },
  foot: { paddingTop: 8, paddingHorizontal: 20, borderTopWidth: 1, borderColor: colors.line },
  stepper: { minHeight: 56, flexDirection: "row", alignItems: "center" },
  label: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 18, color: colors.ink },
  value: {
    ...tight,
    minWidth: 72,
    textAlign: "center",
    fontFamily: fonts.bold,
    fontSize: 20,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  step: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E9ECF1",
    borderRadius: 24,
  },
});
