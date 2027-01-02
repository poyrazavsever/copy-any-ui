import { Pressable, StyleSheet, Text, View } from "react-native";
import { TONES, type Tone } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = { tone: Tone; onTone: (tone: Tone) => void };

/** The same wish said three ways. */
export function Tones({ tone, onTone }: Props) {
  return (
    <View role="radiogroup" aria-label="How to say it" style={styles.list}>
      {TONES.map((one) => {
        const on = one.id === tone;
        return (
          <Pressable
            key={one.id}
            role="radio"
            aria-checked={on}
            aria-label={`${one.name}. ${one.note}`}
            onPress={() => onTone(one.id)}
            style={({ pressed }) => [styles.row, on && styles.on, pressed && { opacity: 0.8 }]}
          >
            <Text maxFontSizeMultiplier={1.4} style={[styles.name, on && { color: colors.white }]}>
              {one.name}
            </Text>
            <Text
              maxFontSizeMultiplier={1.4}
              style={[styles.note, on && { color: colors.onCobalt }]}
            >
              {one.note}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 2, marginHorizontal: -14 },
  row: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  on: { backgroundColor: colors.cobalt },
  name: { ...tight, width: 82, fontFamily: fonts.heavy, fontSize: 19, color: colors.ink },
  note: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 21,
    color: colors.muted,
  },
});
