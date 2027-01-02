import { memo, useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import type { Spot, Thing } from "./packing";
import { ThingPicture } from "./thing-picture";
import { AXLE, BASE, type Frame, timing } from "./truck";

type CargoProps = {
  thing: Thing;
  /** Undefined when the lorry has no room for it: it waits outside, left of the screen. */
  spot?: Spot;
  loaded: boolean;
  /** Its place in the row of things that go in together. */
  turn: number;
  frame: Frame;
};

/** One thing of the load. It comes in through the back and moves up when the lorry changes. */
export const Cargo = memo(function Cargo({ thing, spot, loaded, turn, frame }: CargoProps) {
  const still = useReducedMotion();
  const here = loaded && spot !== undefined;
  const inside = useSharedValue(here ? 1 : 0);
  const x = useSharedValue(spot?.x ?? 0);
  const y = useSharedValue(spot?.y ?? 0);
  const { scale, wall } = frame;
  const { long } = thing;

  useEffect(() => {
    if (!here) {
      inside.set(still ? 0 : withTiming(0, { duration: 240, easing: Easing.in(Easing.quad) }));
      return;
    }
    const into = withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) });
    inside.set(still ? 1 : withDelay(turn * 34, into));
  }, [here, still, turn, inside]);

  const spotX = spot?.x;
  const spotY = spot?.y;
  useEffect(() => {
    if (spotX === undefined || spotY === undefined) return;
    // Something that waits outside takes its new height at once; only what is seen glides.
    const glide = !still && inside.get() > 0;
    x.set(glide ? withTiming(spotX, timing) : spotX);
    y.set(glide ? withTiming(spotY, timing) : spotY);
  }, [spotX, spotY, still, inside, x, y]);

  const place = useAnimatedStyle(() => {
    const size = scale.get();
    const left = wall.get() - (x.get() + long) * size;
    const outside = -long * size - 8;
    return {
      transform: [
        { translateX: outside + (left - outside) * inside.get() },
        { translateY: -(AXLE + y.get()) * size },
        { scale: size / BASE },
      ],
    };
  });

  return (
    <Animated.View style={[styles.thing, place]}>
      <ThingPicture thing={thing} />
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  thing: { position: "absolute", left: 0, bottom: 0, transformOrigin: "bottom left" },
});
