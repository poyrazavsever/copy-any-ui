import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { clock, levelAt, type Opening, PLACE, TIDES } from "./data";
import { colors, fonts, tight } from "./theme";

const [TOP, BOTTOM] = [3.4, 0.2];

type Props = {
  width: number;
  height: number;
  open: Opening;
  leave: number;
  /** Latest minute to turn back on the island, and to step on the shore again. */
  turn: number;
  home: number;
};

/** The sea goes down and comes back; your walk hangs between the two, over the dry hours. */
export function Bowl({ width, height, open, leave, turn, home }: Props) {
  const start = open.from - 50;
  const end = open.to + 50;
  const x = (minute: number) => ((minute - start) / (end - start)) * width;
  const y = (metres: number) => ((TOP - metres) / (TOP - BOTTOM)) * height;
  const points: string[] = [];
  for (let minute = start; minute < end + 5; minute += 5)
    points.push(`${x(minute).toFixed(1)} ${y(levelAt(minute, TIDES)).toFixed(1)}`);
  const sea = `M${points.join("L")}V${height}H0Z`;

  const line = y(PLACE.path);
  const there = leave + PLACE.cross;

  return (
    <View aria-hidden style={{ width, height }}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Path d={sea} fill={colors.sea} />
        {/* Over the sand, on the island, over the sand. */}
        <Path d={`M${x(leave)} ${line}H${x(home)}`} stroke={colors.ink} strokeWidth={5} />
        <Path
          d={`M${x(there)} ${line}H${x(turn)}`}
          stroke={colors.ink}
          strokeWidth={26}
          strokeLinecap="round"
        />
      </Svg>
      <Text
        maxFontSizeMultiplier={1}
        style={[styles.stay, { top: line - 11, left: x(there), width: x(turn) - x(there) }]}
      >
        {turn - there > 50 ? "Island" : ""}
      </Text>
      <Text maxFontSizeMultiplier={1} style={[styles.edge, { left: 16 }]}>
        Dry {clock(open.from)}
      </Text>
      <Text maxFontSizeMultiplier={1} style={[styles.edge, { right: 16 }]}>
        Wet {clock(open.to)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stay: {
    ...tight,
    position: "absolute",
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    color: colors.foam,
  },
  edge: {
    ...tight,
    position: "absolute",
    bottom: 12,
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.foam,
  },
});
