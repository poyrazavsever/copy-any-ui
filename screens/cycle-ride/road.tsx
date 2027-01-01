import { useEffect, useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import type { RouteId } from "./data";
import { colors, fonts, tight } from "./theme";
import { STEP, trackOf } from "./track";
import { TICK } from "./use-ride";

/** Kilometres of road that fit on the screen. */
const SHOWN = 4;
const LOW = 30;
const TOP = 16;
const DOT = 22;

type Props = { id: RouteId; km: number; width: number; height: number };

/** The road as a height profile. You stay where you are and it comes towards you. */
export function Road({ id, km, width, height }: Props) {
  const still = useReducedMotion();
  const track = trackOf(id);
  const perKm = width / SHOWN;
  const you = width * 0.24;
  const at = useSharedValue(km);

  useEffect(() => {
    at.set(still ? km : withTiming(km, { duration: TICK * 1.25, easing: Easing.linear }));
  }, [km, still, at]);

  const { line, ys } = useMemo(() => {
    const [low, high] = [Math.min(...track.heights), Math.max(...track.heights)];
    // A flat round stays flat: no hill is drawn steeper than it deserves.
    const span = Math.max(high - low, 120);
    const ys = track.heights.map(
      (one) => TOP + (1 - (one - low) / span) * (height - LOW - TOP - 20),
    );
    return {
      ys,
      line: ys
        .map((y, i) => `${i ? "L" : "M"}${(i * STEP * perKm).toFixed(1)} ${y.toFixed(1)}`)
        .join(""),
    };
  }, [track, perKm, height]);

  const move = useAnimatedStyle(() => ({ transform: [{ translateX: you - at.get() * perKm }] }));
  const back = useAnimatedStyle(() => ({ transform: [{ translateX: -at.get() * perKm }] }));
  const ride = useAnimatedStyle(() => {
    const spot = at.get() / STEP;
    const i = Math.min(ys.length - 1, Math.floor(spot));
    const from = ys[i] ?? 0;
    return {
      transform: [{ translateY: from + ((ys[i + 1] ?? from) - from) * (spot - i) - DOT / 2 }],
    };
  });

  const long = track.km * perKm;
  const marks = Array.from({ length: Math.floor(track.km) }, (_, i) => i + 1);
  return (
    <View aria-hidden style={{ width, height, overflow: "hidden" }}>
      <Animated.View style={[styles.sheet, { width: long, height }, move]}>
        <Svg width={long} height={height} style={StyleSheet.absoluteFill}>
          <Path d={`${line}V${height}H0Z`} fill={colors.raised} />
          <Path d={line} stroke={colors.pink} strokeWidth={9} strokeLinejoin="round" fill="none" />
        </Svg>
        {marks.map((one) => (
          <Text
            key={one}
            maxFontSizeMultiplier={1}
            style={[styles.km, { left: one * perKm - 30, top: height - LOW }]}
          >
            {one} km
          </Text>
        ))}
      </Animated.View>
      {/* Behind you the line is white: the same drawing, cut off where you are. */}
      <View style={[styles.past, { width: you, height }]}>
        <Animated.View style={[styles.sheet, { width: long, height, left: you }, back]}>
          <Svg width={long} height={height}>
            <Path
              d={line}
              stroke={colors.road}
              strokeWidth={9}
              strokeLinejoin="round"
              fill="none"
            />
          </Svg>
        </Animated.View>
      </View>
      <Animated.View style={[styles.dot, { left: you - DOT / 2 }, ride]} />
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { position: "absolute", left: 0, top: 0 },
  past: { position: "absolute", left: 0, top: 0, overflow: "hidden" },
  km: {
    ...tight,
    position: "absolute",
    width: 60,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    textAlign: "center",
    color: colors.muted,
  },
  dot: {
    position: "absolute",
    top: 0,
    width: DOT,
    height: DOT,
    backgroundColor: colors.road,
    borderWidth: 5,
    borderColor: colors.asphalt,
    borderRadius: DOT / 2,
  },
});
