import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { clock, DAY, DESCENTS, runsOf } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = { width: number; height: number; picked: number; onPick: (index: number) => void };

const HOURS = [600, 660, 720];
const LOW = 30;
const [BOTTOM, TOP] = [1240, 2640];

/** The height over the morning. Lifts are thin, ways down are thick, and each can be tapped. */
export function DayLine({ width, height, picked, onPick }: Props) {
  const first = DAY[0]?.at ?? 0;
  const last = DAY[DAY.length - 1]?.at ?? 1;
  const x = (at: number) => 20 + ((at - first) / (last - first)) * (width - 40);
  const y = (high: number) => 10 + ((TOP - high) / (TOP - BOTTOM)) * (height - LOW - 22);
  const line = (from: number, to: number) =>
    DAY.slice(from, to + 1)
      .map((one, index) => `${index ? "L" : "M"}${x(one.at).toFixed(1)} ${y(one.high).toFixed(1)}`)
      .join("");
  const edge = (index: number) => x(DAY[index]?.at ?? first);

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Path d={`${line(0, DAY.length - 1)}V${height - LOW}H20Z`} fill={colors.shadow} />
        <Path
          d={line(0, DAY.length - 1)}
          stroke={colors.far}
          strokeWidth={4}
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />
        {DESCENTS.map(({ from, to }, index) => (
          <Path
            key={from}
            d={line(from, to)}
            stroke={index === picked ? colors.pink : colors.deep}
            strokeWidth={index === picked ? 13 : 7}
            strokeLinejoin="round"
            strokeLinecap="round"
            fill="none"
          />
        ))}
      </Svg>
      {HOURS.map((hour) => (
        <Text
          key={hour}
          maxFontSizeMultiplier={1}
          style={[styles.hour, { left: x(hour) - 24, top: height - LOW + 6 }]}
        >
          {clock(hour)}
        </Text>
      ))}
      <View role="radiogroup" aria-label="Ways down" style={StyleSheet.absoluteFill}>
        {DESCENTS.map(({ runs, from, to }, index) => (
          <Pressable
            key={from}
            role="radio"
            aria-checked={index === picked}
            aria-label={runsOf(runs)
              .map((run) => run.name)
              .join(", ")}
            onPress={() => onPick(index)}
            style={[
              styles.touch,
              {
                left: (edge(from) + edge(to)) / 2 - Math.max(44, edge(to) - edge(from) + 14) / 2,
                width: Math.max(44, edge(to) - edge(from) + 14),
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hour: {
    ...tight,
    position: "absolute",
    width: 48,
    fontFamily: fonts.body,
    fontSize: 17,
    textAlign: "center",
    color: colors.muted,
  },
  touch: { position: "absolute", top: 0, bottom: LOW },
});
