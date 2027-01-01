import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { colors, fonts, tight } from "./theme";

export const TAPE = 66;

type Props = {
  from: number;
  to: number;
  /** Points for one minute. */
  scale: number;
  /** Minutes between two small marks. */
  tick: number;
  /** Minutes between two numbers. */
  every: number;
};

/** A measure tape that counts hours instead of centimetres. */
export function Tape({ from, to, scale, tick, every }: Props) {
  const height = (to - from) * scale;
  let marks = "";
  for (let at = Math.ceil(from / tick) * tick; at <= to; at += tick) {
    const long = at % every === 0 ? 24 : at % (every / 2) === 0 ? 17 : 9;
    marks += `M${TAPE} ${(at - from) * scale}h${-long}`;
  }
  const numbers: number[] = [];
  for (let at = Math.ceil(from / every) * every; at <= to; at += every) numbers.push(at);

  return (
    <View aria-hidden style={[styles.tape, { height }]}>
      <Svg width={TAPE} height={height} style={StyleSheet.absoluteFill}>
        <Path d={marks} stroke={colors.ink} strokeWidth={1.5} />
      </Svg>
      {numbers.map((at) => (
        <Text
          key={at}
          maxFontSizeMultiplier={1}
          style={[
            styles.number,
            // The number sits under its mark, the last one above it.
            { top: (at - from) * scale + (at === to ? -24 : 3) },
          ]}
        >
          {at / 60}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tape: { width: TAPE, backgroundColor: colors.tape },
  number: {
    ...tight,
    position: "absolute",
    left: 12,
    fontFamily: fonts.strong,
    fontSize: 17,
    lineHeight: 21,
    color: colors.ink,
  },
});
