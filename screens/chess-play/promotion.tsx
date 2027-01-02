import { Pressable, StyleSheet, Text, View } from "react-native";
import { NAMES } from "./game";
import { Figure } from "./piece";
import { CHOICES } from "./rules";
import { colors, fonts, tight } from "./theme";

type Choice = (typeof CHOICES)[number];
type Props = { white: boolean; cell: number; onPick: (kind: Choice | null) => void };

/** A band across the board when a pawn reaches the far side. Tap beside it to think again. */
export function Promotion({ white, cell, onPick }: Props) {
  const size = Math.max(cell * 1.5, 56);
  return (
    <View style={[StyleSheet.absoluteFill, styles.over]}>
      <Pressable
        role="button"
        aria-label="Not this move"
        onPress={() => onPick(null)}
        style={[StyleSheet.absoluteFill, styles.veil]}
      />
      <View style={styles.band}>
        <Text role="heading" aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.title}>
          The pawn becomes
        </Text>
        <View style={styles.row}>
          {CHOICES.map((kind) => (
            <Pressable
              key={kind}
              role="button"
              aria-label={NAMES[kind]}
              onPress={() => onPick(kind)}
              style={({ pressed }) => pressed && { backgroundColor: colors.sage }}
            >
              <Figure kind={kind} white={white} size={size} />
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  over: { justifyContent: "center" },
  veil: { backgroundColor: colors.aubergine, opacity: 0.55 },
  band: { paddingVertical: 14, backgroundColor: colors.ivory },
  title: {
    ...tight,
    paddingHorizontal: 20,
    fontFamily: fonts.narrow,
    fontSize: 24,
    lineHeight: 30,
    color: colors.aubergine,
  },
  row: { flexDirection: "row", justifyContent: "space-around", paddingHorizontal: 8 },
});
