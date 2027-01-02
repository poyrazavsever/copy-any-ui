import { Bike, Check } from "lucide-react-native";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { STOPS } from "./data";
import { ROUND } from "./parts";
import { colors, fonts, tight } from "./theme";

const Line = Animated.createAnimatedComponent(Path);
const LAST = STOPS.length - 1;
const MARK = 46;

type Props = {
  width: number;
  /** Where the edge of the table is lowest. */
  bottom: number;
  /** How far lunch is: 0 is the first stop, 3 the last. */
  at: number;
};

/** The way lunch takes, along the edge of the table. */
export function Rim({ width, bottom, at }: Props) {
  const still = useReducedMotion();
  const radius = width * ROUND;
  const middle = bottom - radius;
  // The outer stops keep room for their words.
  const wide = Math.asin((width / 2 - 50) / radius);
  const whole = wide * 2 * radius;
  // It rolls in from the stop before, and on from wherever it is.
  const way = useSharedValue(still ? at : Math.ceil(at) - 1);

  useEffect(() => {
    way.set(still ? at : withTiming(at, { duration: 1100, easing: Easing.out(Easing.cubic) }));
  }, [at, still, way]);

  const point = (stop: number) => {
    const angle = -wide + (stop / LAST) * wide * 2;
    return { x: width / 2 + Math.sin(angle) * radius, y: middle + Math.cos(angle) * radius };
  };
  const from = point(0);
  const to = point(LAST);
  const path = `M${from.x} ${from.y}A${radius} ${radius} 0 0 0 ${to.x} ${to.y}`;

  const done = useAnimatedProps(() => ({
    strokeDashoffset: whole * (1 - way.get() / LAST),
  }));
  const mark = useAnimatedStyle(() => {
    const angle = -wide + (way.get() / LAST) * wide * 2;
    return {
      transform: [
        { translateX: width / 2 + Math.sin(angle) * radius - MARK / 2 },
        { translateY: middle + Math.cos(angle) * radius - MARK / 2 },
        { rotate: `${-angle}rad` },
      ],
    };
  });

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width={width} height={bottom + MARK} aria-hidden>
        <Path d={path} fill="none" stroke={colors.white} strokeWidth={15} strokeLinecap="round" />
        <Path d={path} fill="none" stroke={colors.line} strokeWidth={8} strokeLinecap="round" />
        <Line
          animatedProps={done}
          d={path}
          fill="none"
          stroke={colors.tomato}
          strokeWidth={8}
          strokeDasharray={[whole, whole]}
        />
        {STOPS.map((stop, index) => (
          <Circle
            key={stop.name}
            cx={point(index).x}
            cy={point(index).y}
            r={9}
            fill={colors.white}
            stroke={index <= at ? colors.tomato : colors.line}
            strokeWidth={6}
          />
        ))}
      </Svg>
      {STOPS.map((stop, index) => (
        <View
          key={stop.name}
          style={[styles.stop, { left: point(index).x - 50, top: point(index).y + 27 }]}
        >
          <Text maxFontSizeMultiplier={1.1} style={[styles.name, index > at && styles.ahead]}>
            {stop.name}
          </Text>
          <Text maxFontSizeMultiplier={1.1} style={styles.time}>
            {stop.at}
          </Text>
        </View>
      ))}
      <Animated.View style={[styles.mark, mark]}>
        {at < LAST ? (
          <Bike size={22} strokeWidth={2.6} color={colors.white} />
        ) : (
          <Check size={22} strokeWidth={3.4} color={colors.white} />
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stop: { position: "absolute", width: 100, alignItems: "center" },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 14, lineHeight: 19, color: colors.ink },
  ahead: { color: colors.muted },
  time: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.muted },
  mark: {
    position: "absolute",
    left: 0,
    top: 0,
    width: MARK,
    height: MARK,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.tomato,
    borderWidth: 4,
    borderColor: colors.white,
    borderRadius: MARK / 2,
  },
});
