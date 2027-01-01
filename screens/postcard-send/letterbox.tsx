import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path, Rect } from "react-native-svg";
import { CARD, type Front } from "./data";
import { FrontFace } from "./face";
import { colors } from "./theme";

type Props = { front: Front; sent: boolean; width: number; height: number };

/** A plain red box, and your card in its slot. Sent, it drops in. */
export function Letterbox({ front, sent, width, height }: Props) {
  const still = useReducedMotion();
  const wide = width * 0.74;
  const high = wide / CARD;
  // On tall phones the box stands a little lower.
  const slot = Math.max(high + 30, height * 0.42);
  const inside = useSharedValue(sent ? 1 : 0);
  useEffect(() => {
    const to = sent ? 1 : 0;
    inside.set(still ? to : withTiming(to, { duration: 620, easing: Easing.in(Easing.cubic) }));
  }, [sent, still, inside]);
  const drop = useAnimatedStyle(() => ({
    transform: [{ translateY: slot - high * 0.82 + inside.get() * high * 0.9 }],
  }));

  return (
    <View aria-hidden style={{ width, height }}>
      <Svg width={width} height={height} style={styles.box}>
        <Path
          d={`M0 ${height}V${slot - 20}a${width / 2} 34 0 0 1 ${width} 0V${height}Z`}
          fill={colors.red}
        />
        <Rect
          x={width * 0.08}
          y={slot - 5}
          width={width * 0.84}
          height={12}
          rx={2}
          fill={colors.redDeep}
        />
        <Rect
          x={width * 0.1}
          y={slot - 2}
          width={width * 0.8}
          height={6}
          rx={1}
          fill={colors.ink}
        />
        <Path
          d={`M${width * 0.13} ${height}V${slot + 40}H${width * 0.87}V${height}`}
          fill="none"
          stroke={colors.redDeep}
          strokeWidth={3}
        />
      </Svg>
      {/* Whatever is below the slot is inside the box. */}
      <View style={[styles.above, { height: slot, left: (width - wide) / 2, width: wide }]}>
        <Animated.View style={drop}>
          <FrontFace front={front} width={wide} height={high} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { position: "absolute", left: 0, top: 0 },
  above: { position: "absolute", top: 0, overflow: "hidden" },
});
