import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { colors, fonts, tight } from "./theme";

export const TALL = 92;
/** Room for a fingertip, also for the small ones at the back. */
const WIDE = 72;
const FLAME = 34;
/** The table is seen from a little above: a circle becomes this much flatter. */
export const FLAT = 0.64;

type Props = {
  name: string;
  label: string;
  /** Degrees from 1 January. */
  angle: number;
  /** How far the table is turned. The day at this angle stands in front. */
  turn: SharedValue<number>;
  radius: number;
  /** Below 1 on short phones. */
  size: number;
  on: boolean;
  /** Only the one before and the one after show their names. */
  named: boolean;
  striped: boolean;
  onPress: () => void;
};

/** One birthday. The candle stays upright while the table turns, and burns when it is in front. */
export function Candle({
  name,
  label,
  angle,
  turn,
  radius,
  size,
  on,
  named,
  striped,
  onPress,
}: Props) {
  const still = useReducedMotion();
  const fire = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    const to = on ? 1 : 0;
    fire.set(
      still
        ? to
        : withDelay(on ? 260 : 0, withSpring(to, { stiffness: 190, damping: on ? 9 : 24 })),
    );
  }, [on, still, fire]);

  const place = useAnimatedStyle(() => {
    const at = ((angle - turn.get()) * Math.PI) / 180;
    const near = (Math.cos(at) + 1) / 2;
    return {
      zIndex: Math.round(near * 100),
      transform: [
        { translateX: Math.sin(at) * radius },
        { translateY: Math.cos(at) * radius * FLAT },
        { scale: (0.62 + near * 0.38) * size },
      ],
    };
  });
  const burn = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, fire.get() * 2)),
    transform: [{ scale: Math.max(0, fire.get()) }],
  }));
  // A name fades when its candle goes round to the far side.
  const tag = useAnimatedStyle(() => {
    const near = Math.cos(((angle - turn.get()) * Math.PI) / 180);
    return { opacity: Math.min(1, Math.max(0, near * 3)) * (1 - Math.min(1, fire.get())) };
  });

  return (
    <Animated.View style={[styles.place, { left: -WIDE / size / 2, width: WIDE / size }, place]}>
      <Pressable role="button" aria-label={label} onPress={onPress} style={styles.touch}>
        <Animated.View style={[styles.flame, burn]}>
          <Svg width={24} height={FLAME} viewBox="0 0 24 34">
            <Path d="M12 0C14 9 24 14 24 23A12 11 0 0 1 0 23C0 14 10 9 12 0Z" fill={colors.flame} />
            <Path
              d="M12 14C13 19 18 21 18 26A6 6 0 0 1 6 26C6 21 11 19 12 14Z"
              fill={colors.butter}
            />
          </Svg>
        </Animated.View>
        {named && (
          <Animated.View aria-hidden style={[styles.tag, tag]}>
            <Text numberOfLines={1} maxFontSizeMultiplier={1} style={styles.name}>
              {name}
            </Text>
          </Animated.View>
        )}
        <View style={styles.wick} />
        <View style={[styles.wax, { backgroundColor: striped ? colors.raspberry : colors.sky }]}>
          {[0, 1, 2].map((stripe) => (
            <View key={stripe} style={styles.stripe} />
          ))}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // The foot of the candle is the point that stands on the table.
  place: {
    position: "absolute",
    top: -(TALL + FLAME + 8),
    transformOrigin: "50% 100%",
  },
  touch: { height: TALL + FLAME + 8, alignItems: "center", justifyContent: "flex-end" },
  flame: {
    position: "absolute",
    top: 0,
    width: 24,
    height: FLAME,
    transformOrigin: "50% 100%",
  },
  tag: { position: "absolute", top: 10, left: 0, right: 0, alignItems: "center" },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 17, lineHeight: 21, color: colors.ink },
  wick: { width: 3, height: 9, borderRadius: 2, backgroundColor: colors.ink },
  wax: { width: 20, height: TALL - 1, borderRadius: 7, overflow: "hidden" },
  stripe: {
    width: 40,
    height: 7,
    marginTop: 14,
    marginLeft: -10,
    backgroundColor: colors.white,
    transform: [{ rotate: "-24deg" }],
  },
});
