import { StyleSheet, Text, View } from "react-native";
import { NAMES } from "./data";
import type { Game } from "./score";
import { colors, fonts, tight } from "./theme";

const SIDES = ["a", "b"] as const;

/** Every point of one game, on the row of whoever won it. */
export function Rally({ game }: { game: Game }) {
  return (
    <View
      role="img"
      aria-label={`Points in order: ${game.run.map((side) => NAMES[side]).join(", ")}`}
      style={styles.rally}
    >
      <View style={styles.names}>
        {SIDES.map((side) => (
          <Text key={side} maxFontSizeMultiplier={1.1} numberOfLines={1} style={styles.who}>
            {NAMES[side]}
          </Text>
        ))}
      </View>
      {game.run.map((side, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: points never change places
        <View key={index} style={styles.slot}>
          <View style={[styles.dot, side === "a" ? styles.up : styles.down]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  rally: { flexDirection: "row", height: 48, marginTop: 14, marginHorizontal: 24 },
  names: { width: 60 },
  who: { ...tight, fontFamily: fonts.strong, fontSize: 15, lineHeight: 24, color: colors.ink },
  slot: { flexShrink: 1, width: 24, alignItems: "center" },
  dot: { position: "absolute", width: "66%", maxWidth: 16, aspectRatio: 1, borderRadius: 8 },
  up: { top: 4, backgroundColor: colors.green },
  down: { top: 28, backgroundColor: colors.clay },
});
