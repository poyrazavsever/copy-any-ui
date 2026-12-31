import { ChevronDown, ChevronUp } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { DISTANCES, SHIFTS, type Shift } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  shift: Shift | null;
  km: number | null;
  onShift: (shift: Shift | null) => void;
  onKm: (km: number | null) => void;
};

/** Two questions, when and how far. The answers open below the one you tap. */
export function Filters({ shift, km, onShift, onKm }: Props) {
  const [open, setOpen] = useState<"shift" | "km" | null>(null);
  const toggle = (name: "shift" | "km") => setOpen(open === name ? null : name);

  return (
    <View style={styles.box}>
      <View style={styles.asks}>
        <Ask word={shift ?? "Any hours"} open={open === "shift"} onPress={() => toggle("shift")} />
        <Ask
          word={km ? `Within ${km} km` : "Any place"}
          open={open === "km"}
          onPress={() => toggle("km")}
        />
      </View>
      {open === "shift" && (
        <Choices
          label="Hours"
          options={[null, ...SHIFTS]}
          picked={shift}
          say={(one) => one ?? "Any"}
          onPick={onShift}
        />
      )}
      {open === "km" && (
        <Choices
          label="Distance"
          options={[...DISTANCES, null]}
          picked={km}
          say={(one) => (one ? `${one} km` : "Any")}
          onPick={onKm}
        />
      )}
    </View>
  );
}

function Ask({ word, open, onPress }: { word: string; open: boolean; onPress: () => void }) {
  const Icon = open ? ChevronUp : ChevronDown;
  return (
    <Pressable
      role="button"
      aria-expanded={open}
      onPress={onPress}
      style={({ pressed }) => [styles.ask, pressed && { opacity: 0.6 }]}
    >
      <Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={styles.askWord}>
        {word}
      </Text>
      <Icon size={18} strokeWidth={2.4} color={colors.ink} />
    </Pressable>
  );
}

type ChoicesProps<T> = {
  label: string;
  options: T[];
  picked: T;
  say: (option: T) => string;
  onPick: (option: T) => void;
};

function Choices<T>({ label, options, picked, say, onPick }: ChoicesProps<T>) {
  return (
    <View role="radiogroup" aria-label={label} style={styles.choices}>
      {options.map((option) => {
        const on = option === picked;
        return (
          <Pressable
            key={say(option)}
            role="radio"
            aria-checked={on}
            onPress={() => onPick(option)}
            style={[styles.choice, on && { backgroundColor: colors.green }]}
          >
            <Text maxFontSizeMultiplier={1.2} style={styles.choiceWord}>
              {say(option)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingHorizontal: 20, paddingBottom: 16, gap: 10 },
  asks: { flexDirection: "row", gap: 8 },
  ask: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 4,
    borderRadius: 4,
    backgroundColor: colors.white,
  },
  askWord: { ...tight, flexShrink: 1, fontFamily: fonts.bold, fontSize: 14, color: colors.ink },
  choices: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  choice: {
    minWidth: 54,
    minHeight: 44,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 4,
    backgroundColor: colors.white,
  },
  choiceWord: { ...tight, fontFamily: fonts.body, fontSize: 14, color: colors.ink },
});
