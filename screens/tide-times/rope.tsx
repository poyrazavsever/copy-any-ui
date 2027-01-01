import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { clock, levelAt, OPENINGS, TIDES } from "./data";
import { colors, fonts, tight } from "./theme";

const STEP = 12;

type Props = { width: number; minutePx: number; total: number };

/** Seven days of sea as one rope, top to bottom. To the right the water is high, to the left it is low. */
export function Rope({ width, minutePx, total }: Props) {
  // Room for the day at the left and a time on each side.
  const [left, right] = [width * 0.4, width - 94];
  const x = (metres: number) => left + ((metres - 0.7) / (5.8 - 0.7)) * (right - left);
  const line = (from: number, to: number) => {
    const points: string[] = [];
    for (let minute = from; ; minute = Math.min(to, minute + STEP)) {
      points.push(`${x(levelAt(minute, TIDES)).toFixed(1)} ${(minute * minutePx).toFixed(1)}`);
      if (minute >= to) break;
    }
    return `M${points.join("L")}`;
  };
  const dry = OPENINGS.filter(({ to }) => to < total).map(({ from, to }) => line(from, to));

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width={width} height={total * minutePx} style={StyleSheet.absoluteFill}>
        <Path
          d={line(0, total)}
          stroke={colors.seaLight}
          strokeWidth={9}
          strokeLinejoin="round"
          fill="none"
        />
        {dry.map((one) => (
          <Path
            key={one}
            d={one}
            stroke={colors.yellow}
            strokeWidth={9}
            strokeLinejoin="round"
            strokeLinecap="round"
            fill="none"
          />
        ))}
      </Svg>
      {TIDES.filter(([when]) => when > 0 && when < total).map(([when, metres]) => {
        const high = metres > 3;
        return (
          <View
            key={when}
            style={[
              styles.label,
              { top: when * minutePx - 19 },
              high
                ? { left: x(metres) + 16 }
                : { right: width - x(metres) + 16, alignItems: "flex-end" },
            ]}
          >
            <Text maxFontSizeMultiplier={1} style={styles.time}>
              {clock(when)}
            </Text>
            <Text maxFontSizeMultiplier={1} style={styles.metres}>
              {metres.toFixed(1)} m
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { position: "absolute" },
  time: { ...tight, fontFamily: fonts.medium, fontSize: 16, lineHeight: 20, color: colors.foam },
  metres: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 18, color: colors.onDeep },
});
