import { Check } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { TODAY, WEEK } from "./data";
import { Coin } from "./parts";
import { colors, fonts, tight } from "./theme";

/** The seven days in one row: collected, today, and what is still to come. */
export function Week({ opened }: { opened: boolean }) {
  return (
    <View style={styles.row}>
      {WEEK.map(({ day, letter, coins }, index) => {
        const got = index < TODAY || (index === TODAY && opened);
        const today = index === TODAY;
        return (
          <View
            key={day}
            role="img"
            aria-label={`${day}, ${coins} coins${got ? ", collected" : today ? ", today" : ""}`}
            style={styles.day}
          >
            <Text maxFontSizeMultiplier={1.1} style={[styles.letter, today && styles.today]}>
              {letter}
            </Text>
            <View style={styles.coin}>
              <Coin size={38} faded={!got && !today} />
              <View style={styles.middle}>
                {got ? (
                  <Check size={19} strokeWidth={3.4} color={colors.ink} />
                ) : (
                  <Text maxFontSizeMultiplier={1.1} style={styles.number}>
                    {coins}
                  </Text>
                )}
              </View>
            </View>
            <View style={[styles.mark, today && { backgroundColor: colors.cherry }]} />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", marginHorizontal: -6 },
  day: { flex: 1, alignItems: "center", gap: 7 },
  letter: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 19,
    color: colors.muted,
  },
  today: { fontFamily: fonts.bold, color: colors.cherry },
  coin: { width: 38, height: 38 },
  middle: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  number: { ...tight, fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  mark: { width: 38, height: 4 },
});
