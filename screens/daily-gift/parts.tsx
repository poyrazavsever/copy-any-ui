import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { colors, fonts, tight } from "./theme";

/** One coin, drawn flat. Give it children to put a number on it. */
export function Coin({ size, faded = false }: { size: number; faded?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <Circle cx={20} cy={20} r={20} fill={faded ? colors.line : colors.coinEdge} />
      <Circle cx={20} cy={20} r={16} fill={faded ? colors.sand : colors.coin} />
    </Svg>
  );
}

/** How many coins you have. */
export function Purse({ coins, color }: { coins: number; color: string }) {
  return (
    <View style={styles.purse}>
      <Coin size={26} />
      <Text maxFontSizeMultiplier={1.2} style={[styles.count, { color }]}>
        {coins}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  purse: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44 },
  count: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 24,
    lineHeight: 30,
    fontVariant: ["tabular-nums"],
  },
});
