import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { colors } from "./theme";

/** Where each drop falls, from the middle of the pot in pot widths, and how far it is ahead. */
const DROPS = [
  { at: -0.22, ahead: 0 },
  { at: 0.06, ahead: 0.37 },
  { at: 0.27, ahead: 0.7 },
];

type Props = { unit: number; fall: number };

/** Three drops that fall for as long as they are on the screen. */
export function Drops({ unit, fall }: Props) {
  const time = useSharedValue(0);

  useEffect(() => {
    time.set(withRepeat(withTiming(1, { duration: 620, easing: Easing.linear }), -1));
    return () => cancelAnimation(time);
  }, [time]);

  return DROPS.map((drop) => <Drop key={drop.at} {...drop} unit={unit} fall={fall} time={time} />);
}

type DropProps = Props & (typeof DROPS)[number] & { time: SharedValue<number> };

function Drop({ at, ahead, unit, fall, time }: DropProps) {
  const size = Math.max(10, unit * 0.16);
  const style = useAnimatedStyle(() => {
    const part = (time.get() + ahead) % 1;
    return {
      opacity: Math.min(1, part * 6),
      transform: [{ translateY: fall * (0.25 + 0.75 * part * part) - size }],
    };
  });
  return (
    <Animated.View style={[styles.drop, { left: unit * (0.5 + at) - size / 2 }, style]}>
      <Svg width={size} height={size * 1.4} viewBox="0 0 10 14">
        <Path d="M5 0C5 4 10 6 10 9.3A5 4.7 0 0 1 0 9.3C0 6 5 4 5 0Z" fill={colors.water} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ drop: { position: "absolute", top: 0 } });
