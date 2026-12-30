import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { COURSES, type Course } from "./data";
import { Plate } from "./parts";

const SETTLE = { stiffness: 120, damping: 18, mass: 1 };
/** Degrees between two plates on the wheel, and how far each one turns on the way. */
const APART = 42;
const TURN = 100;

type Props = {
  course: number;
  size: number;
  width: number;
  height: number;
  onCourse: (at: number) => void;
};

/** The plates lie on the rim of a wheel whose middle is far below. A swipe turns the wheel. */
export function Wheel({ course, size, width, height, onCourse }: Props) {
  const still = useReducedMotion();
  const last = COURSES.length - 1;
  const at = useSharedValue(course);
  const from = useSharedValue(course);
  const held = useSharedValue(false);

  useEffect(() => {
    if (held.get()) return;
    at.set(still ? course : withSpring(course, SETTLE));
  }, [course, still, at, held]);

  // The words follow the finger, not only the end of the swipe.
  useAnimatedReaction(
    () => Math.min(last, Math.max(0, Math.round(at.get()))),
    (now, before) => {
      if (held.get() && before !== null && now !== before) scheduleOnRN(onCourse, now);
    },
  );

  const pan = usePanGesture({
    activeOffsetX: [-8, 8],
    failOffsetY: [-16, 16],
    onActivate: () => {
      "worklet";
      held.set(true);
      from.set(at.get());
    },
    onUpdate: (event) => {
      "worklet";
      const to = from.get() - event.translationX / (size * 0.95);
      // Past the first and the last plate it gives a little, then holds.
      const over = to < 0 ? to : to > last ? to - last : 0;
      at.set(to - over * 0.7);
    },
    onDeactivate: (event) => {
      "worklet";
      const thrown = at.get() - (event.velocityX / size) * 0.18;
      const near = Math.round(from.get());
      const to = Math.min(last, near + 1, Math.max(0, near - 1, Math.round(thrown)));
      held.set(false);
      at.set(still ? to : withSpring(to, SETTLE));
      scheduleOnRN(onCourse, to);
    },
  });

  return (
    <GestureDetector gesture={pan}>
      <View aria-hidden style={[styles.stage, { width, height }]}>
        {COURSES.map((one, index) => (
          <Spot
            key={one.id}
            course={one}
            index={index}
            at={at}
            size={size}
            left={(width - size) / 2}
            top={(height - size) / 2}
          />
        ))}
      </View>
    </GestureDetector>
  );
}

type SpotProps = {
  course: Course;
  index: number;
  at: SharedValue<number>;
  size: number;
  left: number;
  top: number;
};

function Spot({ course, index, at, size, left, top }: SpotProps) {
  const radius = size * 1.5;
  const place = useAnimatedStyle(() => {
    const away = index - at.get();
    const angle = (away * APART * Math.PI) / 180;
    return {
      opacity: Math.abs(away) < 2 ? 1 : 0,
      transform: [
        { translateX: Math.sin(angle) * radius },
        { translateY: (1 - Math.cos(angle)) * radius },
        { rotate: `${away * TURN}deg` },
      ],
    };
  });
  return (
    <Animated.View pointerEvents="none" style={[styles.spot, { left, top }, place]}>
      <Plate course={course} size={size} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stage: { overflow: "visible" },
  spot: { position: "absolute" },
});
