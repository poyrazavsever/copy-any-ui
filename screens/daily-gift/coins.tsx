import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Coin } from "./parts";

type Spot = { x: number; y: number };

/** Where each coin is thrown before it turns towards the count, in parts of the throw. */
const THROWS: Spot[] = [
  { x: -0.9, y: -0.55 },
  { x: 0.75, y: -0.7 },
  { x: -0.35, y: -1 },
  { x: 0.95, y: -0.2 },
  { x: -1.05, y: -0.1 },
  { x: 0.25, y: -1.05 },
  { x: -0.6, y: -0.8 },
  { x: 0.55, y: -0.4 },
  { x: -0.1, y: -0.65 },
  { x: 0.9, y: -0.85 },
];
export const FLYING = THROWS.length;

/** Coins that leave the box and land one after the other on the count. */
export function CoinFlight({ from, to, onLand }: { from: Spot; to: Spot; onLand: () => void }) {
  const clock = useSharedValue(0);
  useEffect(() => {
    clock.set(withTiming(1, { duration: 1500, easing: Easing.linear }));
  }, [clock]);
  return (
    <View aria-hidden style={[StyleSheet.absoluteFill, { pointerEvents: "none" }]}>
      {THROWS.map((turn, index) => (
        <FlyingCoin
          key={`${turn.x} ${turn.y}`}
          clock={clock}
          delay={index * 0.045}
          from={from}
          turn={{ x: from.x + turn.x * 130, y: from.y + turn.y * 130 }}
          to={to}
          onLand={onLand}
        />
      ))}
    </View>
  );
}

const SIZE = 34;

function FlyingCoin({
  clock,
  delay,
  from,
  turn,
  to,
  onLand,
}: {
  clock: SharedValue<number>;
  delay: number;
  from: Spot;
  turn: Spot;
  to: Spot;
  onLand: () => void;
}) {
  useAnimatedReaction(
    () => clock.get() >= delay + 0.58,
    (landed, before) => {
      if (landed && before === false) scheduleOnRN(onLand);
    },
  );
  const fly = useAnimatedStyle(() => {
    const t = Math.min(1, Math.max(0, (clock.get() - delay) / 0.58));
    // Out quickly to the turning point, then faster and faster to the count.
    const out = 1 - (1 - Math.min(1, t / 0.45)) ** 3;
    const home = Math.max(0, (t - 0.4) / 0.6) ** 2.2;
    const x = from.x + (turn.x - from.x) * out;
    const y = from.y + (turn.y - from.y) * out;
    return {
      opacity: t > 0 && t < 1 ? 1 : 0,
      transform: [
        { translateX: x + (to.x - x) * home - SIZE / 2 },
        { translateY: y + (to.y - y) * home - SIZE / 2 },
        { scale: 0.5 + out * 0.5 - home * 0.25 },
      ],
    };
  });
  return (
    <Animated.View style={[styles.coin, fly]}>
      <Coin size={SIZE} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ coin: { position: "absolute", left: 0, top: 0 } });
