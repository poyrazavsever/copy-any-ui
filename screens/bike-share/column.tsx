import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Svg, { Ellipse, Path } from "react-native-svg";
import { colors, fonts, tight } from "./theme";

const Body = Animated.createAnimatedComponent(Path);
const Lid = Animated.createAnimatedComponent(Ellipse);
const WIDE = 42;
const ROUND = 9;
/** Room for the number above the column. */
const HEAD = 34;

type Props = {
  label: string;
  count: number;
  on: boolean;
  /** Where the foot stands. */
  x: number;
  y: number;
  /** Points for one bike. */
  unit: number;
  most: number;
  onPress: () => void;
};

/** A station as a column: the more there is, the taller it stands. */
export function Column({ label, count, on, x, y, unit, most, onPress }: Props) {
  const still = useReducedMotion();
  const tall = useSharedValue(count * unit);
  const room = most * unit + HEAD + ROUND * 2;

  useEffect(() => {
    const to = count * unit;
    tall.set(still ? to : withSpring(to, { stiffness: 170, damping: 17 }));
  }, [count, unit, still, tall]);

  const foot = room - ROUND;
  const body = useAnimatedProps(() => {
    const top = foot - Math.max(0, tall.get());
    return {
      d: `M0 ${top}A${WIDE / 2} ${ROUND} 0 0 0 ${WIDE} ${top}V${foot}A${WIDE / 2} ${ROUND} 0 0 1 0 ${foot}Z`,
    };
  });
  const lid = useAnimatedProps(() => ({ cy: foot - Math.max(0, tall.get()) }));
  const number = useAnimatedStyle(() => ({
    transform: [{ translateY: foot - Math.max(0, tall.get()) - ROUND - HEAD + 2 }],
  }));

  // The place you can touch is never smaller than a fingertip.
  const touch = Math.max(56, count * unit + HEAD + ROUND);
  return (
    <Pressable
      role="radio"
      aria-label={label}
      aria-checked={on}
      onPress={onPress}
      style={[styles.touch, { left: x - 28, top: y + ROUND - touch, height: touch }]}
    >
      <Svg width={WIDE} height={room} style={[styles.column, { bottom: 0 }]}>
        <Body animatedProps={body} fill={on ? colors.pink : colors.petrol} />
        <Lid
          animatedProps={lid}
          cx={WIDE / 2}
          rx={WIDE / 2}
          ry={ROUND}
          fill={on ? colors.pinkLight : colors.petrolLight}
        />
      </Svg>
      <Animated.View style={[styles.head, { top: touch - room }, number]}>
        <View style={styles.pill}>
          <Text allowFontScaling={false} style={styles.number}>
            {count}
          </Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  touch: { position: "absolute", width: 56 },
  column: { position: "absolute", left: (56 - WIDE) / 2 },
  head: {
    position: "absolute",
    left: 0,
    width: 56,
    height: HEAD,
    alignItems: "center",
    justifyContent: "center",
  },
  pill: {
    minWidth: 34,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    borderRadius: 13,
  },
  number: { ...tight, fontFamily: fonts.heavy, fontSize: 16, color: colors.ink },
});
