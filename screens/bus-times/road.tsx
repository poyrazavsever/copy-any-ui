import { useEffect } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { BUS, Bus } from "./bus";
import { GAP } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = { stops: string[]; goal: number; driven: number; pace: number; height: number };

/** The bus stands still in the picture; the road and its stops come towards it. */
export function Road({ stops, goal, driven, pace, height }: Props) {
  const still = useReducedMotion();
  const { width } = useWindowDimensions();
  const at = useSharedValue(driven / GAP);

  // The first minute after a stop speeds up, the last one before it slows down.
  useEffect(() => {
    if (still || pace === 0) {
      at.set(driven / GAP);
      return;
    }
    const easing = driven % GAP ? Easing.out(Easing.quad) : Easing.in(Easing.quad);
    at.set(withTiming((driven + 1) / GAP, { duration: pace * 0.96, easing }));
  }, [driven, pace, still, at]);

  // Bigger than the phone: the back of the bus is still outside.
  const wide = Math.min(width * 1.22, (height - 56) * 3.1);
  const high = (wide * BUS.high) / BUS.long;
  const nose = width * 0.84;
  const door = nose - wide * 0.13;
  const step = width * 1.15;

  const move = useAnimatedStyle(() => ({ transform: [{ translateX: -at.get() * step }] }));

  return (
    <View aria-hidden style={[styles.view, { height }]}>
      <View style={[styles.bus, { left: nose - wide }]}>
        <Bus
          width={wide}
          body={colors.white}
          glass={colors.blueDeep}
          stripe={colors.red}
          tyre={colors.ink}
        />
      </View>
      {/* The doors look at us, so the stops stand in front of the bus. */}
      <Animated.View style={[StyleSheet.absoluteFill, move]}>
        {stops.map((name, index) => (
          <View
            key={name}
            style={[styles.pole, { left: door + (index + 1) * step, height: high * 1.16 }]}
          >
            <View style={styles.post} />
            <View style={[styles.flag, index === goal && { backgroundColor: colors.red }]}>
              <Text
                maxFontSizeMultiplier={1}
                style={[styles.name, index === goal && { color: colors.white }]}
              >
                {name}
              </Text>
            </View>
          </View>
        ))}
      </Animated.View>
      <View style={styles.road} />
    </View>
  );
}

const KERB = 20;
const styles = StyleSheet.create({
  view: { overflow: "hidden", backgroundColor: colors.blue },
  road: {
    position: "absolute",
    right: 0,
    bottom: KERB - 5,
    left: 0,
    height: 5,
    backgroundColor: colors.ink,
  },
  bus: { position: "absolute", bottom: KERB - 1 },
  pole: { position: "absolute", bottom: KERB, width: 220, alignItems: "flex-start" },
  post: { width: 5, flex: 1, backgroundColor: colors.white },
  flag: {
    position: "absolute",
    top: 0,
    left: 0,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: colors.white,
  },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 15, color: colors.blue },
});
