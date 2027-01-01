import { StyleSheet, Text, View } from "react-native";
import Animated, { interpolate, type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { euros, type Receipt, rate, sum, TRIP, taxIn } from "./data";
import { colors, fonts, tight } from "./theme";

export const PAPER = { width: 232, height: 262 };

type Props = {
  receipt: Receipt;
  /** 0 to 1: how far down the reading line has come. */
  line: SharedValue<number>;
};

/** The receipt in front of the camera, drawn. Swap it for the photo and lay the marks on top. */
export function Paper({ receipt, line }: Props) {
  const printed = sum(receipt.items.map((item) => item[1]));
  const day = TRIP.days[receipt.day];
  const bar = useAnimatedStyle(() => ({
    opacity: interpolate(line.get(), [0, 0.03, 0.95, 1], [0, 1, 1, 0]),
    transform: [{ translateY: line.get() * PAPER.height }],
  }));
  return (
    <View aria-hidden style={styles.paper}>
      <Text maxFontSizeMultiplier={1} style={styles.shop}>
        {receipt.shop}
      </Text>
      <Marked at={0.25} line={line}>
        <Text maxFontSizeMultiplier={1} style={styles.small}>
          {`${day?.town}, ${day?.date} May`}
        </Text>
      </Marked>
      <View style={styles.items}>
        {receipt.items.map(([name, cents]) => (
          <View key={name} style={styles.row}>
            <Text maxFontSizeMultiplier={1} style={styles.small}>
              {name}
            </Text>
            <Text maxFontSizeMultiplier={1} style={styles.small}>
              {(cents / 100).toFixed(2)}
            </Text>
          </View>
        ))}
      </View>
      <View style={styles.rule} />
      <Marked at={0.74} line={line} wide>
        <Text maxFontSizeMultiplier={1} style={styles.total}>
          Total
        </Text>
        <Text maxFontSizeMultiplier={1} style={styles.total}>
          {euros(printed)}
        </Text>
      </Marked>
      <Marked at={0.87} line={line} wide>
        <Text maxFontSizeMultiplier={1} style={styles.small}>
          {`${rate(receipt.kind)}% tax in it`}
        </Text>
        <Text maxFontSizeMultiplier={1} style={styles.small}>
          {(taxIn(printed, rate(receipt.kind)) / 100).toFixed(2)}
        </Text>
      </Marked>
      <Animated.View style={[styles.bar, bar]} />
    </View>
  );
}

type MarkedProps = {
  at: number;
  line: SharedValue<number>;
  wide?: boolean;
  children: React.ReactNode;
};

/** A line on the paper that is marked as soon as the reading line has passed it. */
function Marked({ at, line, wide, children }: MarkedProps) {
  const mark = useAnimatedStyle(() => ({
    transform: [{ scaleX: interpolate(line.get(), [at, at + 0.12], [0, 1], "clamp") }],
  }));
  return (
    <View style={[styles.row, !wide && styles.short]}>
      <Animated.View style={[styles.mark, mark]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  paper: {
    width: PAPER.width,
    height: PAPER.height,
    padding: 20,
    backgroundColor: colors.white,
    boxShadow: "0px 14px 30px rgba(96, 72, 0, 0.22)",
  },
  shop: { ...tight, fontFamily: fonts.strong, fontSize: 19, lineHeight: 26, color: colors.ink },
  small: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 22, color: colors.ink },
  total: { ...tight, fontFamily: fonts.strong, fontSize: 20, lineHeight: 30, color: colors.ink },
  items: { flex: 1, justifyContent: "center" },
  row: { flexDirection: "row", justifyContent: "space-between" },
  short: { alignSelf: "flex-start" },
  rule: { height: 1.5, marginBottom: 6, backgroundColor: colors.ink },
  mark: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: -6,
    right: -6,
    backgroundColor: "#D9D4FF",
    transformOrigin: "0% 50%",
  },
  bar: {
    position: "absolute",
    top: -1,
    left: -18,
    right: -18,
    height: 3,
    backgroundColor: colors.violet,
  },
});
