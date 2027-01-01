import { ArrowLeft, type LucideIcon, Minus, Plus } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, tight } from "./theme";

type IconProps = { icon: LucideIcon; label: string; off?: boolean; onPress: () => void };

export function IconButton({ icon: Icon, label, off, onPress }: IconProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.icon, off && { opacity: 0.35 }, pressed && styles.pressed]}
    >
      <Icon size={22} strokeWidth={2.25} color={colors.blue} />
    </Pressable>
  );
}

export function Head({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.head}>
      <IconButton icon={ArrowLeft} label="Back" onPress={onBack} />
      <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

type ActionProps = { label: string; off?: boolean; onPress: () => void };

export function Action({ label, off, onPress }: ActionProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        off && { backgroundColor: colors.line },
        pressed && styles.pressed,
      ]}
    >
      <Text maxFontSizeMultiplier={1.2} style={[styles.actionText, off && { color: colors.muted }]}>
        {label}
      </Text>
    </Pressable>
  );
}

type PickProps<Name extends string> = {
  label: string;
  options: readonly [Name, Name];
  value: Name;
  onChange: (value: Name) => void;
};

/** Two words, one of them yours. */
export function Pick<Name extends string>({ label, options, value, onChange }: PickProps<Name>) {
  return (
    <View role="radiogroup" aria-label={label} style={styles.pick}>
      {options.map((one) => {
        const on = one === value;
        return (
          <Pressable
            key={one}
            role="radio"
            aria-checked={on}
            onPress={() => onChange(one)}
            style={[styles.option, on && styles.on]}
          >
            <Text maxFontSizeMultiplier={1.15} style={[styles.word, on && styles.wordOn]}>
              {one.charAt(0).toUpperCase() + one.slice(1)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

type StepProps = {
  name: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
};

export function Stepper({ name, value, min, max, onChange }: StepProps) {
  return (
    <View style={styles.stepper}>
      <Text maxFontSizeMultiplier={1.2} style={styles.name}>
        {name}
      </Text>
      <IconButton
        icon={Minus}
        label={`${name}, one less`}
        off={value <= min}
        onPress={() => onChange(value - 1)}
      />
      <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.value}>
        {value}
      </Text>
      <IconButton
        icon={Plus}
        label={`${name}, one more`}
        off={value >= max}
        onPress={() => onChange(value + 1)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.65 },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.blueSoft,
  },
  head: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 20 },
  title: { ...tight, flex: 1, fontFamily: fonts.strong, fontSize: 24, color: colors.ink },
  action: {
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: colors.blue,
  },
  actionText: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.white },
  pick: { flex: 1, flexDirection: "row", gap: 18 },
  option: {
    minHeight: 46,
    justifyContent: "center",
    borderBottomWidth: 2.5,
    borderColor: "transparent",
  },
  on: { borderColor: colors.blue },
  word: { ...tight, fontFamily: fonts.body, fontSize: 17, color: colors.muted },
  wordOn: { fontFamily: fonts.strong, color: colors.ink },
  stepper: { flexDirection: "row", alignItems: "center", gap: 4, minHeight: 56 },
  name: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 18, color: colors.ink },
  value: {
    ...tight,
    width: 62,
    textAlign: "center",
    fontFamily: fonts.strong,
    fontSize: 22,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
});
