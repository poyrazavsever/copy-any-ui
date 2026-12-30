import { Image, type ImageSource } from "expo-image";
import { useEffect, useRef } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

export type Member = {
  id: string;
  name: string;
  picture: ImageSource | number;
  background: string;
};

/** Width divided by height of the pictures. */
const FRAME = 600 / 678;
const CROUCH = 130;
const HOP = 380;
const LAND = { stiffness: 300, damping: 9, mass: 1 };

type Props = {
  member: Member;
  /** 1 comes from the right and leaves to the left, -1 the other way, 0 is already there. */
  from: number;
  leaves: number;
  /** Changes when the character should jump for joy. */
  cheer: boolean;
  height: number;
  /** How far the character stands from the middle, in points. */
  shift: number;
  width: number;
  drag: SharedValue<number>;
  onGone: () => void;
};

/** One character. Hops in with weight, leans with the finger, crouches and hops away. */
export function Hopper(props: Props) {
  const { member, from, leaves, cheer, height, shift, width, drag, onGone } = props;
  const still = useReducedMotion();
  const far = width / 2 + height * FRAME * 0.6;
  const x = useSharedValue(still ? 0 : from * far);
  const y = useSharedValue(0);
  const squash = useSharedValue(0);
  const lean = useSharedValue(0);

  const arrived = useRef(from === 0 || still);

  // Coming in: one arc, a hard squash on landing, then it settles. Only once, whatever changes.
  useEffect(() => {
    if (arrived.current) return;
    arrived.current = true;
    x.set(withDelay(CROUCH, withTiming(0, { duration: HOP, easing: Easing.out(Easing.quad) })));
    y.set(withDelay(CROUCH, arc(-height * 0.16, HOP)));
    lean.set(
      withSequence(withTiming(from * 9, { duration: CROUCH }), withDelay(HOP, withSpring(0, LAND))),
    );
    squash.set(
      withDelay(CROUCH + HOP, withSequence(withTiming(1, { duration: 80 }), withSpring(0, LAND))),
    );
  }, [from, height, lean, squash, x, y]);

  // Going out: lean and crouch first, then the jump.
  useEffect(() => {
    if (leaves === 0) return;
    if (still) {
      onGone();
      return;
    }
    lean.set(withTiming(-leaves * 13, { duration: CROUCH }));
    squash.set(
      withSequence(withTiming(0.9, { duration: CROUCH }), withTiming(-0.5, { duration: 120 })),
    );
    y.set(withDelay(CROUCH, arc(-height * 0.14, HOP)));
    x.set(
      withDelay(
        CROUCH,
        withTiming(-leaves * far, { duration: HOP, easing: Easing.in(Easing.quad) }, (done) => {
          if (done) scheduleOnRN(onGone);
        }),
      ),
    );
  }, [leaves, still, onGone, far, height, lean, squash, x, y]);

  useEffect(() => {
    if (!cheer || still) return;
    y.set(arc(-height * 0.1, 420));
    squash.set(
      withDelay(420, withSequence(withTiming(0.8, { duration: 80 }), withSpring(0, LAND))),
    );
  }, [cheer, still, height, squash, y]);

  const style = useAnimatedStyle(() => {
    const pulled = leaves === 0 ? drag.get() : 0;
    return {
      transform: [
        { translateX: shift + x.get() + pulled * 0.35 },
        { translateY: y.get() },
        { rotate: `${lean.get() + pulled * 0.05}deg` },
        { scaleX: 1 + squash.get() * 0.07 },
        { scaleY: 1 - squash.get() * 0.12 },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.body,
        { width: height * FRAME, height, marginLeft: (-height * FRAME) / 2 },
        style,
      ]}
    >
      <Image alt="" source={member.picture} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

/** Up slowing down, down speeding up: what makes a hop look heavy. */
function arc(top: number, duration: number) {
  return withSequence(
    withTiming(top, { duration: duration * 0.5, easing: Easing.out(Easing.quad) }),
    withTiming(0, { duration: duration * 0.5, easing: Easing.in(Easing.quad) }),
  );
}

const styles = StyleSheet.create({
  body: { position: "absolute", left: "50%", bottom: 0, transformOrigin: "50% 90%" },
});
