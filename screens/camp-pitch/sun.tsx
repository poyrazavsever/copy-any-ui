import { Sun as SunIcon } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { clock } from "./data";
import { colors, fonts, tight } from "./theme";

/** Light from five in the morning until ten at night. */
const [DAWN, DARK] = [300, 1320];
const share = (minute: number) => ((minute - DAWN) / (DARK - DAWN)) * 100;

/** The day as a bar, with the hours in which the sun reaches the tent. */
export function Sun({ sun: [from, to] }: { sun: [number, number] }) {
  const hours = (to - from) / 60;
  return (
    <View style={styles.sun}>
      <View aria-hidden style={styles.day}>
        <View
          style={[styles.light, { left: `${share(from)}%`, width: `${share(to) - share(from)}%` }]}
        >
          <SunIcon size={18} strokeWidth={2.6} color={colors.pine} />
        </View>
      </View>
      <Text maxFontSizeMultiplier={1.25} style={styles.words}>
        Sun from {clock(from)} to {clock(to)}
        <Text style={styles.hours}>
          , {Math.floor(hours)}
          {hours % 1 ? " and a half" : ""} hours
        </Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sun: { marginTop: 18 },
  day: { height: 30, overflow: "hidden", backgroundColor: colors.pine, borderRadius: 6 },
  light: {
    position: "absolute",
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.orange,
  },
  words: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.strong,
    fontSize: 18,
    lineHeight: 24,
    color: colors.pine,
  },
  hours: { fontFamily: fonts.body, color: colors.muted },
});
