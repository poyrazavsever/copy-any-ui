import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { daysLeft, FIRST_DAY, shortDate } from "./data";
import { colors, fonts, tight } from "./theme";

/** The weeks of the move as a road: the small lorry stands at today. */
export function Road() {
  const gone = Math.min(1, Math.max(0, (-daysLeft - FIRST_DAY) / -FIRST_DAY));
  return (
    <View aria-hidden style={styles.road}>
      <View style={styles.way}>
        <View style={{ flex: gone }} />
        <Svg width={84} height={46} viewBox="0 0 84 46">
          <Path d="M0 3Q0 0 3 0H53Q56 0 56 3V36H0Z" fill={colors.yellow} />
          <Path d="M58 10H68Q71 10 72 12L77 22L81 24Q83 25 83 28V36H58Z" fill={colors.yellow} />
          <Path d="M63 14H68L72 22H63Z" fill={colors.white} />
          <Circle cx={16} cy={37} r={8.5} fill={colors.ink} />
          <Circle cx={68} cy={37} r={8.5} fill={colors.ink} />
          <Circle cx={16} cy={37} r={3.5} fill={colors.white} />
          <Circle cx={68} cy={37} r={3.5} fill={colors.white} />
        </Svg>
        <View style={{ flex: 1 - gone }} />
      </View>
      <View style={styles.line} />
      <View style={styles.ends}>
        <Text maxFontSizeMultiplier={1.3} style={styles.end}>
          {shortDate(FIRST_DAY)}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.end}>
          {shortDate(0)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  road: { paddingHorizontal: 24, paddingTop: 14, paddingBottom: 20 },
  way: { flexDirection: "row" },
  line: { height: 4, borderRadius: 2, backgroundColor: colors.ink },
  ends: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  end: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
});
