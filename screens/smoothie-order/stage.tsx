import { type ReactNode, useEffect, useState } from "react";
import { type LayoutChangeEvent, StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { CUP, type Drink, DrinkView } from "./drink";

const SLIDE = { stiffness: 150, damping: 20, mass: 1 };
/** Lid height as part of the whole cup picture; the straw is above it. */
const LID = 0.52;
/** Width of the longest name in Syne Bold, in font sizes. */
const NAME = 3.72;

type Props = {
  drinks: Drink[];
  at: number;
  onChange: (index: number) => void;
  scale: number;
  /** Where the names may begin. */
  top: number;
  /** The row above the stage and the order row below it. */
  children: [ReactNode, ReactNode];
};

/** Everything that moves hangs on `page`: 0 is the first drink, 0.5 is half-way to the second. */
export function Stage({ drinks, at, onChange, scale, top, children }: Props) {
  const [box, setBox] = useState({ width: 0, height: 0 });
  const still = useReducedMotion();
  const page = useSharedValue(at);
  const from = useSharedValue(at);
  const grow = useSharedValue(scale);
  const last = drinks.length - 1;

  useEffect(() => {
    page.set(still ? at : withSpring(at, SLIDE));
  }, [at, still, page]);
  useEffect(() => {
    grow.set(still ? scale : withSpring(scale, { stiffness: 260, damping: 13 }));
  }, [scale, still, grow]);

  const pan = usePanGesture({
    activeOffsetX: [-10, 10],
    failOffsetY: [-20, 20],
    onActivate: () => {
      from.set(page.get());
    },
    onUpdate: (event) => {
      if (still) return;
      const next = from.get() - event.translationX / box.width;
      // Past the first and last drink the finger pulls against a rubber band.
      const edge = Math.min(Math.max(next, 0), last);
      page.set(edge + (next - edge) * 0.3);
    },
    onDeactivate: (event) => {
      const thrown = from.get() - (event.translationX + event.velocityX * 0.18) / box.width;
      const near = Math.min(Math.max(Math.round(thrown), at - 1, 0), at + 1, last);
      if (!still) page.set(withSpring(near, { ...SLIDE, velocity: -event.velocityX / box.width }));
      if (near !== at) scheduleOnRN(onChange, near);
    },
  });

  const wall = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      page.get(),
      drinks.map((_, index) => index),
      drinks.map((drink) => drink.background),
    ),
  }));

  // Two lines of name fit between `top` and the lid, which covers the foot of the second one.
  const cup = Math.min(box.height * 0.98, (box.width * 0.8) / CUP);
  const lid = box.height - cup * LID;
  const name = Math.min((box.width - 32) / NAME, (lid - top) / 1.5);
  const room = { width: box.width, cup, name, nameTop: lid - name * 1.52 };

  return (
    <Animated.View style={[styles.wall, wall]}>
      <GestureDetector gesture={pan}>
        <View
          aria-hidden
          style={styles.stage}
          onLayout={(event: LayoutChangeEvent) => setBox(event.nativeEvent.layout)}
        >
          {box.width > 0 &&
            drinks.map((drink, index) => (
              <DrinkView
                key={drink.id}
                drink={drink}
                index={index}
                page={page}
                grow={grow}
                room={room}
              />
            ))}
        </View>
      </GestureDetector>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wall: { flex: 1, overflow: "hidden" },
  stage: { flex: 1 },
});
