import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { euros, type Receipt } from "./data";
import { colors, fonts, tight } from "./theme";

const TEETH = 22;
const EDGE = `M0 10 ${Array.from({ length: TEETH }, (_, i) => `L${i * 10 + 5} 0 L${i * 10 + 10} 10`).join(" ")} Z`;

/** The paper itself: torn at the top, still in the slot at the bottom. */
export function Paper({ receipt, tall }: { receipt: Receipt; tall: number }) {
  const total = receipt.lines.reduce((sum, line) => sum + line.cents, 0);
  return (
    <View>
      <Svg width="100%" height={10} viewBox={`0 0 ${TEETH * 10} 10`} preserveAspectRatio="none">
        <Path d={EDGE} fill={colors.white} />
      </Svg>
      <View style={[styles.paper, { paddingBottom: tall }]}>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.shop}>
          {receipt.shop}
        </Text>
        <Text style={styles.when}>{receipt.when}</Text>
        <View style={{ marginVertical: tall * 0.45 }}>
          {receipt.lines.map((line) => (
            <View key={line.name} style={[styles.line, { minHeight: tall }]}>
              <Text style={styles.name}>{line.name}</Text>
              <Text style={styles.sum}>{euros(line.cents)}</Text>
            </View>
          ))}
        </View>
        <View style={[styles.line, styles.total]}>
          <Text style={styles.totalWord}>Total</Text>
          <Text style={styles.totalWord}>{euros(total)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // One point up, so no hairline shows between the torn edge and the sheet.
  paper: { marginTop: -1, paddingTop: 20, paddingHorizontal: 22, backgroundColor: colors.white },
  shop: {
    ...tight,
    fontFamily: fonts.black,
    fontSize: 25,
    lineHeight: 32,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  when: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  line: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  name: { ...tight, flexShrink: 1, fontFamily: fonts.body, fontSize: 17, color: colors.ink },
  sum: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 17,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  total: { paddingTop: 14, borderTopWidth: 2, borderTopColor: colors.ink },
  totalWord: { ...tight, fontFamily: fonts.black, fontSize: 21, lineHeight: 28, color: colors.ink },
});
