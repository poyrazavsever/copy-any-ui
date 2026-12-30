import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, tight } from "./theme";

export type Option = {
  id: string;
  name: string;
  /** A short word above it, for days. */
  over?: string;
  /** Can't be picked. */
  off?: boolean;
};

type Props = {
  label: string;
  options: Option[];
  picked: string;
  onPick: (id: string) => void;
};

/** One line of choices from margin to margin. The picked one is a bone coloured tile. */
export function Row({ label, options, picked, onPick }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <View role="radiogroup" aria-label={label} style={styles.options}>
        {options.map((option) => {
          const on = option.id === picked;
          return (
            <Pressable
              key={option.id}
              role="radio"
              aria-checked={on}
              aria-disabled={option.off}
              aria-label={[option.over, option.name, option.off && "taken"]
                .filter(Boolean)
                .join(" ")}
              disabled={option.off}
              onPress={() => onPick(option.id)}
              style={[styles.option, option.over && styles.high, on && styles.on]}
            >
              {option.over && (
                <Text maxFontSizeMultiplier={1.1} style={[styles.over, on && styles.dark]}>
                  {option.over}
                </Text>
              )}
              <Text
                maxFontSizeMultiplier={1.1}
                style={[styles.name, option.off && styles.off, on && styles.dark]}
              >
                {option.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: 10, paddingHorizontal: 24 },
  label: { ...tight, fontFamily: fonts.bold, fontSize: 16, lineHeight: 21, color: colors.bone },
  options: { flexDirection: "row", backgroundColor: colors.raised, borderRadius: 3 },
  option: { flex: 1, minHeight: 52, alignItems: "center", justifyContent: "center" },
  high: { minHeight: 66, gap: 2 },
  on: { backgroundColor: colors.bone, borderRadius: 3 },
  over: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 18, color: colors.muted },
  name: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 17,
    fontVariant: ["tabular-nums"],
    color: colors.bone,
  },
  dark: { color: colors.petrol },
  off: { fontFamily: fonts.body, color: colors.muted, textDecorationLine: "line-through" },
});
