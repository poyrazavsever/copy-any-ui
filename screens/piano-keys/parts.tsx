import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Part } from "./data";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; quiet?: boolean; onPress: () => void };

export function Button({ word, quiet, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        quiet && { backgroundColor: colors.dusk },
        pressed && { opacity: 0.75 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.15} style={[styles.word, quiet && { color: colors.ivory }]}>
        {word}
      </Text>
    </Pressable>
  );
}

/** The whole part as small bars, from left to right. */
export function Roll({ part, high, dim }: { part: Part; high: number; dim?: boolean }) {
  // The pieces here lie between the low G and the A above the middle.
  const line = high / 15;
  return (
    <View aria-hidden style={{ height: high }}>
      {part.notes.map((note) => (
        <View
          key={`${note.key}-${note.at}`}
          style={{
            position: "absolute",
            left: `${(note.at / part.beats) * 100}%`,
            width: `${(note.long / part.beats) * 100 - 0.9}%`,
            top: (69 - note.key) * line,
            height: Math.max(5, line * 1.6),
            borderRadius: 3,
            backgroundColor: dim ? colors.muted : colors[note.hand],
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    flexGrow: 1,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: colors.right,
  },
  word: { ...tight, textAlign: "center", fontFamily: fonts.big, fontSize: 23, color: colors.ink },
});
