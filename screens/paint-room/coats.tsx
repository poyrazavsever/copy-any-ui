import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

const LANES = [0, 1, 2, 3, 4];
type Coat = { id: number; hex: string };

/** The painted wall. A new colour is rolled over the old one, lane by lane, down and up again. */
export function Coats({ hex }: { hex: string }) {
  const [coats, setCoats] = useState<Coat[]>([{ id: 0, hex }]);
  const top = coats[coats.length - 1];
  // Picking again before it is dry just starts the next coat on top; five wet ones are enough.
  if (top && top.hex !== hex) setCoats([...coats.slice(-4), { id: top.id + 1, hex }]);

  return (
    <View aria-hidden style={StyleSheet.absoluteFill}>
      {coats.map((coat) => (
        <Roll
          key={coat.id}
          hex={coat.hex}
          dry={coat.id === 0}
          onDry={() => setCoats((now) => now.filter((one) => one.id >= coat.id))}
        />
      ))}
    </View>
  );
}

function Roll({ hex, dry, onDry }: { hex: string; dry: boolean; onDry: () => void }) {
  const still = useReducedMotion();
  const at = useSharedValue(dry || still ? 1 : 0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: a coat is rolled once, when it is new.
  useEffect(() => {
    if (at.get() === 1) return;
    at.set(
      withTiming(1, { duration: 760, easing: Easing.inOut(Easing.quad) }, (done) => {
        "worklet";
        if (done) scheduleOnRN(onDry);
      }),
    );
  }, []);
  return LANES.map((lane) => <Lane key={lane} lane={lane} hex={hex} at={at} />);
}

function Lane({ lane, hex, at }: { lane: number; hex: string; at: SharedValue<number> }) {
  const begins = lane * 0.13;
  const style = useAnimatedStyle(() => ({
    transform: [{ scaleY: interpolate(at.get(), [begins, begins + 0.48], [0, 1], "clamp") }],
  }));
  return (
    <Animated.View
      style={[
        styles.lane,
        {
          left: `${lane * 20}%`,
          backgroundColor: hex,
          transformOrigin: lane % 2 === 0 ? "top" : "bottom",
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  // A little wider than a fifth, so no old paint shows between two lanes.
  lane: { position: "absolute", top: 0, bottom: 0, width: "20.5%" },
});
