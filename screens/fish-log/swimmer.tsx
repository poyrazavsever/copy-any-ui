import { useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import type { KindId } from "./data";
import { Fish } from "./fish";

type Props = {
  id: KindId;
  name: string;
  faces: "left" | "right";
  long: number;
  tall: number;
  left: number;
  top: number;
  /** Time for one slow glide, in ms. Each fish has its own. */
  slow: number;
  on: boolean;
  onPress: () => void;
};

/** A fish at its depth, gliding a little to and fro. The chosen one holds still for the line. */
export function Swimmer(props: Props) {
  const { id, name, faces, long, tall, left, top, slow, on, onPress } = props;
  const still = useReducedMotion();
  const glide = useSharedValue(0);

  useEffect(() => {
    if (on || still) {
      glide.set(still ? 0 : withTiming(0, { duration: 300 }));
      return;
    }
    const ease = { duration: slow, easing: Easing.inOut(Easing.sin) };
    glide.set(withRepeat(withTiming(faces === "left" ? 7 : -7, ease), -1, true));
    return () => cancelAnimation(glide);
  }, [on, still, slow, faces, glide]);

  const move = useAnimatedStyle(() => ({ transform: [{ translateX: glide.get() }] }));
  // A flat fish still gets a finger's height to tap.
  const more = Math.max(0, (46 - tall) / 2);
  return (
    <Animated.View style={[styles.at, { left, top: top - more }, move]}>
      <Pressable
        role="radio"
        aria-checked={on}
        aria-label={name}
        onPress={onPress}
        style={{ paddingVertical: more }}
      >
        <Fish id={id} long={long} faces={faces} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ at: { position: "absolute" } });
