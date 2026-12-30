import { StyleSheet, Text, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Circle, Line } from "react-native-svg";
import { HIGHEST, LOWEST } from "./data";
import { colors, fonts, tight } from "./theme";

/** How far the wheel turns for one degree of warmth. */
export const TURN = 15;

const HALVES = Array.from({ length: (HIGHEST - LOWEST) * 2 + 1 }, (_, i) => LOWEST + i / 2);
const LABEL = 48;

/** The wheel at the side. The mark at its left edge points at the temperature. */
export function Wheel({ radius, warmth }: { radius: number; warmth: SharedValue<number> }) {
  const size = radius * 2;
  const small = radius < 170;
  const turn = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(warmth.get() - LOWEST) * TURN}deg` }],
  }));
  /** Warmer numbers lie further down, so pushing the wheel up makes it warmer. */
  const place = (degrees: number, from: number) => {
    const angle = Math.PI - ((degrees - LOWEST) * TURN * Math.PI) / 180;
    return { x: radius + Math.cos(angle) * from, y: radius + Math.sin(angle) * from };
  };

  return (
    <View aria-hidden style={{ width: size, height: size }}>
      <Animated.View style={[StyleSheet.absoluteFill, turn]}>
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <Circle cx={radius} cy={radius} r={radius} fill={colors.wheel} />
          {HALVES.map((degrees) => {
            const whole = Number.isInteger(degrees);
            const a = place(degrees, radius - 12);
            const b = place(degrees, radius - (whole ? 30 : 22));
            return (
              <Line
                key={degrees}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={colors.ink}
                strokeWidth={whole ? 2.5 : 1.5}
                strokeLinecap="round"
              />
            );
          })}
        </Svg>
        {HALVES.filter(Number.isInteger).map((degrees) => {
          const { x, y } = place(degrees, radius - (small ? 52 : 58));
          return (
            <View
              key={degrees}
              style={[
                styles.label,
                {
                  left: x - LABEL / 2,
                  top: y - LABEL / 2,
                  transform: [{ rotate: `${-(degrees - LOWEST) * TURN}deg` }],
                },
              ]}
            >
              <Text allowFontScaling={false} style={[styles.degrees, small && { fontSize: 17 }]}>
                {degrees}
              </Text>
            </View>
          );
        })}
      </Animated.View>
      <View style={[styles.mark, { top: radius - 3 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    position: "absolute",
    width: LABEL,
    height: LABEL,
    alignItems: "center",
    justifyContent: "center",
  },
  degrees: { ...tight, fontFamily: fonts.bold, fontSize: 21, color: colors.ink },
  mark: {
    position: "absolute",
    left: -14,
    width: 46,
    height: 6,
    backgroundColor: colors.ink,
    borderRadius: 3,
  },
});
