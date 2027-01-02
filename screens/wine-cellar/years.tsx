import { StyleSheet, Text, View } from "react-native";
import { TODAY, type Wine } from "./data";
import { colors, fonts, tight } from "./theme";

/** The life of the wine as a line: thick while it is good to drink, with today on it. */
export function Years({ wine }: { wine: Wine }) {
  const last = Math.max(wine.until, TODAY) + 2;
  const at = (year: number) => (year - wine.year) / (last - wine.year);
  const spot = (year: number) => ({ left: `${at(year) * 100}%` as const });

  return (
    <View
      role="img"
      accessible
      aria-label={`Drink from ${wine.from} until ${wine.until}. Today is ${TODAY}.`}
      style={styles.box}
    >
      <View style={styles.line} />
      <View style={[styles.good, spot(wine.from), { right: `${(1 - at(wine.until)) * 100}%` }]} />
      <View style={[styles.today, spot(TODAY)]} />
      <Text maxFontSizeMultiplier={1.3} style={[styles.word, styles.above, spot(TODAY)]}>
        Today
      </Text>
      {[wine.from, wine.until].map((year) => (
        <Text
          key={year}
          maxFontSizeMultiplier={1.3}
          style={[styles.word, styles.below, spot(year)]}
        >
          {year}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { height: 82 },
  line: {
    position: "absolute",
    top: 41,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: colors.onCherryQuiet,
  },
  good: {
    position: "absolute",
    top: 36,
    height: 11,
    borderRadius: 6,
    backgroundColor: colors.straw,
  },
  today: {
    position: "absolute",
    top: 25,
    width: 2,
    height: 33,
    marginLeft: -1,
    backgroundColor: colors.onCherry,
  },
  word: {
    ...tight,
    position: "absolute",
    width: 60,
    marginLeft: -30,
    textAlign: "center",
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.onCherry,
  },
  above: { top: 1 },
  below: { top: 59, fontFamily: fonts.body, color: colors.onCherryQuiet },
});
