import { ArrowLeft, Minus, Plus } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, tight } from "./theme";

/** Back arrow with the name of the page beside it. */
export function TopBar({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.bar}>
      <Pressable
        role="button"
        aria-label="Back to the menu"
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
      >
        <ArrowLeft size={24} color={colors.cream} />
      </Pressable>
      <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

type MainButtonProps = { word: string; price?: string; onPress: () => void };

/** The one mustard button at the foot of a page. */
export function MainButton({ word, price, onPress }: MainButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.main, pressed && { opacity: 0.88 }]}
    >
      <Text maxFontSizeMultiplier={1.2} style={[styles.mainWord, { flex: 1 }]}>
        {word}
      </Text>
      {price && (
        <Text maxFontSizeMultiplier={1.2} style={styles.mainWord}>
          {price}
        </Text>
      )}
    </Pressable>
  );
}

type StepperProps = {
  count: number;
  name: string;
  least?: number;
  most?: number;
  onChange: (by: number) => void;
};

export function Stepper({ count, name, least = 0, most = 20, onChange }: StepperProps) {
  return (
    <View style={styles.stepper}>
      <Step icon="less" name={name} off={count <= least} onPress={() => onChange(-1)} />
      <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.count}>
        {count}
      </Text>
      <Step icon="more" name={name} off={count >= most} onPress={() => onChange(1)} />
    </View>
  );
}

type StepProps = { icon: "less" | "more"; name: string; off: boolean; onPress: () => void };

function Step({ icon, name, off, onPress }: StepProps) {
  const Icon = icon === "less" ? Minus : Plus;
  return (
    <Pressable
      role="button"
      aria-label={`One ${icon} ${name}`}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.step, off && { opacity: 0.5 }, pressed && { opacity: 0.6 }]}
    >
      <Icon size={20} strokeWidth={2.4} color={colors.cream} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Stays readable when a hopping bun flies past it.
  bar: {
    zIndex: 1,
    flexDirection: "row",
    alignItems: "center",
    minHeight: 48,
    paddingHorizontal: 10,
  },
  back: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  title: { ...tight, fontFamily: fonts.display, fontSize: 32, color: colors.cream },
  main: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.mustard,
    borderRadius: 12,
  },
  mainWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.onMustard },
  stepper: { flexDirection: "row", alignItems: "center" },
  step: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.raised,
    borderRadius: 10,
  },
  count: {
    ...tight,
    minWidth: 38,
    fontFamily: fonts.bold,
    fontSize: 18,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
    color: colors.cream,
  },
});
