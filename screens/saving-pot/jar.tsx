import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { colors } from "./theme";

const FALL = 420;
/** Coins that stick out of the surface: place from the left and how deep they sit, in jar widths. */
const HEAP = [
  { x: 0.03, y: 0.07 },
  { x: 0.74, y: 0.08 },
  { x: 0.2, y: 0.1 },
  { x: 0.56, y: 0.11 },
  { x: 0.38, y: 0.08 },
];
const COIN = 0.22;

/** Jar measures for a width, so a label beside it can stand at the level. */
export function measure(width: number, tall = 1.12) {
  const lid = width * 0.15;
  const neck = width * 0.05;
  const body = width * tall;
  return { lid, neck, body, high: lid + neck + body };
}

type Props = {
  width: number;
  /** From 0 to 1, the true share of the goal. */
  level: number;
  /** Where the level would be with the sum you are choosing. */
  next?: number;
  color: string;
  pale: string;
  /** Goes up with every payment: then coins fall in. */
  drops?: number;
  coins?: number;
  /** Height of the glass in jar widths. */
  tall?: number;
};

export function Jar({
  width,
  level,
  next = level,
  color,
  pale,
  drops = 0,
  coins = 1,
  tall,
}: Props) {
  const still = useReducedMotion();
  const { lid, neck, body } = measure(width, tall);
  const full = useSharedValue(level);
  const soon = useSharedValue(next);

  useEffect(() => {
    const rise = withSpring(level, { stiffness: 120, damping: 15 });
    full.set(still ? level : drops > 0 ? withDelay(FALL - 60, rise) : rise);
  }, [level, drops, still, full]);
  useEffect(() => {
    soon.set(still ? next : withSpring(next, { stiffness: 260, damping: 30 }));
  }, [next, still, soon]);

  const fill = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - Math.min(1, full.get())) * body }],
  }));
  const ghost = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - Math.min(1, soon.get())) * body }],
  }));
  const coin = width * COIN;

  return (
    <View aria-hidden style={{ width, height: lid + neck + body }}>
      <View
        style={[
          styles.neck,
          { top: lid, left: width * 0.16, right: width * 0.16, height: neck + 12 },
        ]}
      />
      <View style={[styles.body, { top: lid + neck, height: body, borderRadius: width * 0.2 }]}>
        <Animated.View style={[styles.fill, { height: body, backgroundColor: pale }, ghost]} />
        <Animated.View style={[styles.fill, { height: body }, fill]}>
          {HEAP.map((one) => (
            <Coin key={one.x} size={coin} left={one.x * width} top={-one.y * width} />
          ))}
          <View style={{ height: body, backgroundColor: color }} />
        </Animated.View>
        <View
          style={[styles.shine, { left: width * 0.1, width: width * 0.07, top: width * 0.16 }]}
        />
      </View>
      {!still &&
        drops > 0 &&
        [0, 1, 2]
          .slice(0, coins)
          .map((index) => (
            <Falling
              key={`${drops}-${index}`}
              size={coin}
              left={width * (0.39 + (index % 2 ? 0.1 : -0.06) * Math.min(index, 1))}
              wait={index * 90}
              from={-width * 0.5}
              to={lid + neck + (1 - level) * body - coin * 0.4}
            />
          ))}
      <View
        style={[
          styles.lid,
          { left: width * 0.1, right: width * 0.1, height: lid, borderRadius: lid * 0.3 },
        ]}
      />
    </View>
  );
}

type CoinProps = { size: number; left: number; top: number };

function Coin({ size, left, top }: CoinProps) {
  return (
    <View style={[styles.coin, { left, top, width: size, height: size, borderRadius: size / 2 }]}>
      <View
        style={[styles.ring, { borderRadius: size / 2, borderWidth: Math.max(1, size * 0.07) }]}
      />
    </View>
  );
}

type FallingProps = { size: number; left: number; wait: number; from: number; to: number };

/** Falls behind the lid and is gone when it reaches the heap. */
function Falling({ size, left, wait, from, to }: FallingProps) {
  const at = useSharedValue(0);
  useEffect(() => {
    at.set(withDelay(wait, withTiming(1, { duration: FALL, easing: Easing.in(Easing.quad) })));
  }, [at, wait]);
  const fall = useAnimatedStyle(() => ({
    opacity: at.get() === 0 || at.get() === 1 ? 0 : 1,
    transform: [{ translateY: from + (to - from) * at.get() }],
  }));
  return (
    <Animated.View style={[styles.falling, { left }, fall]}>
      <Coin size={size} left={0} top={0} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  neck: { position: "absolute", backgroundColor: colors.glass },
  body: {
    position: "absolute",
    left: 0,
    right: 0,
    overflow: "hidden",
    backgroundColor: colors.glass,
  },
  fill: { position: "absolute", left: 0, right: 0 },
  shine: { position: "absolute", bottom: "18%", backgroundColor: "#FFFFFF59", borderRadius: 20 },
  lid: { position: "absolute", top: 0, backgroundColor: colors.ink },
  coin: { position: "absolute", padding: 3, backgroundColor: colors.gold },
  ring: { flex: 1, borderColor: colors.goldDeep },
  falling: { position: "absolute", top: 0 },
});
