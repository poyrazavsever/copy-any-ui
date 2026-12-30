import { Image } from "expo-image";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  interpolateColor,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import type { Look } from "./data";

const SLIDE = { stiffness: 150, damping: 23, mass: 1 };

type Props = {
  looks: Look[];
  at: number;
  width: number;
  height: number;
  top: number;
  onChange: (index: number) => void;
};

/** One jacket at a time. The ground takes on the next colour as far as your finger has gone. */
export function Carousel({ looks, at, width, height, top, onChange }: Props) {
  const still = useReducedMotion();
  const page = useSharedValue(at);
  const from = useSharedValue(at);
  const last = looks.length - 1;

  useEffect(() => {
    page.set(still ? at : withSpring(at, SLIDE));
  }, [at, still, page]);

  const pan = usePanGesture({
    activeOffsetX: [-10, 10],
    failOffsetY: [-16, 16],
    onActivate: () => {
      from.set(page.get());
    },
    onUpdate: (event) => {
      if (still) return;
      const next = from.get() - event.translationX / width;
      // Past the first and last colour the jacket gives a little, then holds.
      const edge = Math.min(Math.max(next, 0), last);
      page.set(edge + (next - edge) * 0.25);
    },
    onDeactivate: (event) => {
      const thrown = from.get() - (event.translationX + event.velocityX * 0.18) / width;
      const near = Math.min(Math.max(Math.round(thrown), at - 1, 0), at + 1, last);
      if (!still) page.set(withSpring(near, { ...SLIDE, velocity: -event.velocityX / width }));
      if (near !== at) scheduleOnRN(onChange, near);
    },
  });

  const stops = looks.map((_, index) => index);
  const grounds = looks.map((look) => look.ground);
  const ground = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(page.get(), stops, grounds),
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[{ height, paddingTop: top }, styles.stage, ground]}>
        <View style={styles.room}>
          {looks.map((look, index) => (
            <Hanging key={look.id} look={look} index={index} page={page} width={width} />
          ))}
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

type HangingProps = { look: Look; index: number; page: SharedValue<number>; width: number };

/** Swings a little on the way in and out, like something on a hanger. */
function Hanging({ look, index, page, width }: HangingProps) {
  const move = useAnimatedStyle(() => {
    const off = index - page.get();
    return {
      opacity: Math.abs(off) > 1.4 ? 0 : 1,
      transform: [{ translateX: off * width * 1.24 }, { rotate: `${off * 13}deg` }],
    };
  });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.hanging, move]}>
      <Image source={look.picture} alt="" contentFit="contain" style={styles.picture} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stage: { overflow: "hidden" },
  room: { flex: 1 },
  hanging: { transformOrigin: "50% 0%", paddingHorizontal: 6, paddingBottom: 20 },
  picture: { flex: 1 },
});
