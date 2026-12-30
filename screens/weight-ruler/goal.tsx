import { Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { GOALS, type GoalId } from "./data";
import { Step } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  goal: GoalId;
  /** Height and weight in words, as set on the two rulers. */
  says: string;
  onChange: (goal: GoalId) => void;
  onBack: () => void;
};

export function Goal({ goal, says, onChange, onBack }: Props) {
  const [saved, setSaved] = useState(false);
  return (
    <Step
      step={3}
      title={saved ? "You are set up" : "And your goal?"}
      help={saved ? `Saved: ${says}` : says}
      action={saved ? "Change it" : "Save setup"}
      onAction={() => setSaved(!saved)}
      onBack={onBack}
    >
      <View role="radiogroup" aria-label="Goal" style={styles.choices}>
        {GOALS.map(({ id, name, text }) => {
          const on = id === goal;
          return (
            <Pressable
              key={id}
              role="radio"
              aria-label={`${name}. ${text}`}
              aria-checked={on}
              aria-disabled={saved}
              disabled={saved}
              onPress={() => onChange(id)}
              style={({ pressed }) => [
                styles.choice,
                on && styles.on,
                pressed && { opacity: 0.85 },
                saved && !on && { opacity: 0.45 },
              ]}
            >
              <View style={styles.words}>
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[styles.name, on && { color: colors.onViolet }]}
                >
                  {name}
                </Text>
                <Text
                  maxFontSizeMultiplier={1.4}
                  style={[styles.text, on && { color: colors.onVioletMuted }]}
                >
                  {text}
                </Text>
              </View>
              <View style={[styles.mark, on && styles.markOn]}>
                {on && <Check size={20} strokeWidth={3} color={colors.violet} />}
              </View>
            </Pressable>
          );
        })}
      </View>
    </Step>
  );
}

const styles = StyleSheet.create({
  choices: { flexGrow: 1, gap: 10, paddingTop: 24, paddingHorizontal: 24 },
  choice: {
    flexGrow: 1,
    minHeight: 86,
    maxHeight: 150,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 22,
    backgroundColor: colors.pale,
    borderRadius: 26,
  },
  on: { backgroundColor: colors.violet },
  words: { flex: 1, gap: 4 },
  name: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 25,
    lineHeight: 31,
    letterSpacing: -0.6,
    color: colors.text,
  },
  text: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  mark: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2.5,
    borderColor: colors.violetSoft,
    borderRadius: 16,
  },
  markOn: { backgroundColor: colors.onViolet, borderColor: colors.onViolet },
});
