import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { RADIUS } from "./pile";
import { colors, fonts, tight } from "./theme";

type Props = { text: string; note?: string; answer?: boolean };

/** One side of a card: white asks, blue answers. The words are as large as they can be. */
export function Face({ text, note, answer }: Props) {
  const { width } = useWindowDimensions();
  // The longest word has to fit on one line.
  const longest = Math.max(...text.split(" ").map((word) => word.length));
  const size = Math.min(text.length > 26 ? width * 0.1 : 112, (width - 96) / (longest * 0.62));
  return (
    <View style={[styles.face, answer && styles.answer]}>
      <Text
        maxFontSizeMultiplier={1.1}
        style={[
          styles.text,
          { fontSize: size, lineHeight: size * 1.16 },
          answer && { color: colors.card },
        ]}
      >
        {text}
      </Text>
      {note && (
        <Text maxFontSizeMultiplier={1.3} style={[styles.note, answer && { color: colors.card }]}>
          {note}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  face: {
    flex: 1,
    justifyContent: "space-between",
    gap: 12,
    padding: 28,
    borderRadius: RADIUS,
    borderWidth: 1.5,
    borderColor: colors.cardEdge,
    backgroundColor: colors.card,
  },
  answer: { borderColor: colors.blue, backgroundColor: colors.blue },
  text: { ...tight, fontFamily: fonts.bold, letterSpacing: -0.4, color: colors.ink },
  note: { ...tight, fontFamily: fonts.medium, fontSize: 18, lineHeight: 25, color: colors.muted },
});
