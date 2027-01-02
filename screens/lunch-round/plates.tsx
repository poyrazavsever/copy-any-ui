import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { DISHES, type Dish } from "./data";
import { Plate, Table } from "./parts";
import { colors } from "./theme";

const COUNT = DISHES.length;
/** From one plate to the next around the table. */
const STEP = (50 * Math.PI) / 180;
/** How much of the plates next to it looks in from the sides. */
const PEEK = 30;
const SPRING = { stiffness: 110, damping: 17, mass: 1 };

type Props = {
  /** Counts on without end in both directions. */
  at: number;
  width: number;
  onChange: (at: number) => void;
};

/** A round table that turns under your finger and stops with one plate in front of you. */
export function Plates({ at, width, onChange }: Props) {
  const still = useReducedMotion();
  const [height, setHeight] = useState(0);
  const turn = useSharedValue(at);
  const start = useSharedValue(at);

  const size = Math.min(width * 0.86, height - 20);
  const middle = height / 2;
  const reach = (width / 2 + size / 2 - PEEK) / Math.sin(STEP);

  useEffect(() => {
    turn.set(still ? at : withSpring(at, SPRING));
  }, [at, still, turn]);

  const pan = usePanGesture({
    activeOffsetX: [-8, 8],
    failOffsetY: [-14, 14],
    onActivate: () => {
      "worklet";
      start.set(turn.get());
    },
    onUpdate: (event) => {
      "worklet";
      const next = start.get() - event.translationX / (width * 0.8);
      turn.set(Math.min(Math.max(next, at - 1), at + 1));
    },
    onDeactivate: (event) => {
      "worklet";
      const speed = -event.velocityX / (width * 0.8);
      const moved = turn.get() - at + speed * 0.2;
      // A quarter of the way is enough to mean it.
      const near = moved > 0.25 ? at + 1 : moved < -0.25 ? at - 1 : at;
      turn.set(still ? near : withSpring(near, { ...SPRING, velocity: speed }));
      if (near !== at) scheduleOnRN(onChange, near);
    },
  });

  return (
    <GestureDetector gesture={pan}>
      <View
        style={styles.room}
        onLayout={({ nativeEvent }) => setHeight(nativeEvent.layout.height)}
      >
        {height > 0 && (
          <>
            <Table width={width} color={colors.tomato} top={middle + size * 0.06} />
            {DISHES.map((dish, index) => (
              <Seat
                key={dish.id}
                dish={dish}
                index={index}
                turn={turn}
                size={size}
                reach={reach}
                left={width / 2 - size / 2}
                top={middle - size / 2}
              />
            ))}
          </>
        )}
      </View>
    </GestureDetector>
  );
}

type SeatProps = {
  dish: Dish;
  index: number;
  turn: SharedValue<number>;
  size: number;
  reach: number;
  left: number;
  top: number;
};

function Seat({ dish, index, turn, size, reach, left, top }: SeatProps) {
  const style = useAnimatedStyle(() => {
    const now = turn.get();
    // Out of sight a plate changes sides, so the table never ends.
    const away = index - now - Math.round((index - now) / COUNT) * COUNT;
    const angle = away * STEP;
    return {
      transform: [
        { translateX: Math.sin(angle) * reach },
        { translateY: (1 - Math.cos(angle)) * reach },
        { rotate: `${angle}rad` },
      ],
    };
  });
  return (
    <Animated.View pointerEvents="none" style={[styles.seat, { left, top }, style]}>
      <Plate dish={dish} size={size} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Tall enough to stay a large plate; the page scrolls when a phone is shorter than that.
  room: { flex: 1, minHeight: 200 },
  seat: { position: "absolute" },
});
