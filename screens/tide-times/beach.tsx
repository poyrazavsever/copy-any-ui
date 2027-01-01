import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Path, Rect } from "react-native-svg";
import { clock, levelAt, PLACE, TIDES } from "./data";
import { colors, fonts, tight } from "./theme";

/** The beach cut open from the shore to the island: how far along (0 to 1), how high in metres. */
const GROUND: [number, number][] = [
  [-0.04, 7.1],
  [0.04, 6.8],
  [0.16, 4.3],
  [0.3, 2.05],
  [0.4, 1.8],
  [0.5, 2.05],
  [0.63, 4.7],
  [0.74, 6.9],
  [0.79, 6.4],
  [0.86, 3.4],
  [0.94, 0.5],
  [1.04, -0.2],
];
/** The path runs over the sand from one dry end to the other. */
const PATH = GROUND.slice(1, 8);
const [TOP, BOTTOM] = [8.6, -1];
const WAVE = 65;

type Props = { width: number; height: number; minute: SharedValue<number>; at: number };

/** The water stands behind the sand, so it only shows where it really is. */
export function Beach({ width, height, minute, at }: Props) {
  const { y, ground, path, wave, hut } = useMemo(() => {
    const y = (metres: number) => ((TOP - metres) / (TOP - BOTTOM)) * height;
    // A soft line through all points: each one leans the way its neighbours lie.
    const at = (points: [number, number][], i: number) => {
      const [x, m] = points[Math.min(points.length - 1, Math.max(0, i))] ?? [0, 0];
      return [x * width, y(m)] as const;
    };
    const curve = (points: [number, number][]) =>
      points
        .map((_, i) => {
          const [[ax, ay], [bx, by], [cx, cy], [dx, dy]] = [
            at(points, i - 2),
            at(points, i - 1),
            at(points, i),
            at(points, i + 1),
          ];
          if (i === 0) return `M${cx} ${cy}`;
          return `C${bx + (cx - ax) / 6} ${by + (cy - ay) / 6} ${cx - (dx - bx) / 6} ${cy - (dy - by) / 6} ${cx} ${cy}`;
        })
        .join("");
    const crests = Array.from(
      { length: Math.ceil(width / WAVE) + 3 },
      () => "q16.250 -5 32.500 0t32.500 0",
    );
    return {
      y,
      ground: `${curve(GROUND)}V${height}H${-0.04 * width}Z`,
      path: curve(PATH),
      wave: `M0 5${crests.join("")}V${height + 40}H0Z`,
      hut: { x: 0.745 * width, y: y(6.9) },
    };
  }, [width, height]);

  const water = useAnimatedStyle(() => ({
    // The crests wander with the hours, so the sea seems to come and go.
    transform: [
      { translateX: -((minute.get() * 0.6) % WAVE) - WAVE },
      { translateY: y(levelAt(minute.get(), TIDES)) - 5 },
    ],
  }));

  const next = TIDES.findIndex(([when]) => when > at);
  const around = [TIDES[next - 1], TIDES[next]];
  const high = around.find((one) => one && one[1] > 3);
  const low = around.find((one) => one && one[1] < 3);
  const dry = levelAt(at, TIDES) < PLACE.path;
  const wide = width + WAVE * 3;

  return (
    <View aria-hidden style={{ width, height, overflow: "hidden" }}>
      <Animated.View style={[styles.water, { width: wide }, water]}>
        <Svg width={wide} height={height + 40}>
          <Path d={wave} fill={colors.sea} />
        </Svg>
      </Animated.View>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Path d={ground} fill={colors.sand} />
        <Path
          d={path}
          stroke={dry ? colors.yellow : colors.sandDeep}
          strokeWidth={8}
          strokeLinecap="round"
          fill="none"
        />
        {/* The hut on the island. */}
        <Path
          d={`M${hut.x - 15} ${hut.y - 15}L${hut.x} ${hut.y - 29}L${hut.x + 15} ${hut.y - 15}Z`}
          fill={colors.deep}
        />
        <Rect x={hut.x - 11} y={hut.y - 16} width={22} height={18} fill={colors.deep} />
      </Svg>
      {high && (
        <View
          style={[styles.mark, { top: y(high[1]) - 25, left: width * 0.17, width: width * 0.45 }]}
        >
          <Text maxFontSizeMultiplier={1} style={styles.markWord}>
            High {clock(high[0])}, {high[1].toFixed(1)} m
          </Text>
          <View style={styles.line} />
        </View>
      )}
      {low && (
        <View style={[styles.mark, { top: y(low[1]), left: width * 0.17, width: width * 0.45 }]}>
          <View style={styles.line} />
          <Text maxFontSizeMultiplier={1} style={[styles.markWord, { marginTop: 3 }]}>
            Low {clock(low[0])}, {low[1].toFixed(1)} m
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  water: { position: "absolute", top: 0, left: 0 },
  mark: { position: "absolute", alignItems: "center" },
  markWord: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
  },
  line: { width: "100%", height: 2, backgroundColor: colors.ink, opacity: 0.55 },
});
