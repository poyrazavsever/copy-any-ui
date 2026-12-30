import { Image } from "expo-image";
import { useEffect } from "react";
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
import { DISHES, type Dish } from "./dishes";

const COUNT = DISHES.length;
/** How far a plate turns before the next one has taken its place, in radians. */
const TURN = 2.1;
const SPIN = { stiffness: 70, damping: 15, mass: 1 };

type Props = {
  /** Counts on without end in both directions. */
  at: number;
  onChange: (at: number) => void;
  /** Across, in points, and where the middle of the plate is. */
  size: number;
  x: number;
  y: number;
  /** While the shopping list is open the plate rests. */
  locked: boolean;
};

/** The plate is a dial. Turned to the right it rolls off to the right, and the next one follows. */
export function Plates({ at, onChange, size, x, y, locked }: Props) {
  const still = useReducedMotion();
  const page = useSharedValue(at);
  const middle = useSharedValue(y);
  const last = useSharedValue({ x: 0, y: 0 });
  const start = useSharedValue(at);
  const radius = size / 2;

  useEffect(() => {
    page.set(still ? at : withSpring(at, SPIN));
  }, [at, still, page]);

  useEffect(() => {
    middle.set(still ? y : withSpring(y, { stiffness: 120, damping: 20, mass: 1 }));
  }, [y, still, middle]);

  /** How much a step of the finger turns the plate; close to the middle it stays gentle. */
  const turned = (fx: number, fy: number, dx: number, dy: number) => {
    "worklet";
    const rx = fx - x;
    const ry = fy - y;
    const reach = Math.max(rx * rx + ry * ry, radius * radius * 0.3);
    return (rx * dy - ry * dx) / reach / TURN;
  };

  const pan = usePanGesture({
    enabled: !locked,
    minDistance: 6,
    onActivate: (event) => {
      last.set({ x: event.x, y: event.y });
      start.set(page.get());
    },
    onUpdate: (event) => {
      const { x: fromX, y: fromY } = last.get();
      last.set({ x: event.x, y: event.y });
      const step = turned(event.x, event.y, event.x - fromX, event.y - fromY);
      const next = page.get() + step;
      page.set(Math.min(Math.max(next, start.get() - 1), start.get() + 1));
    },
    onDeactivate: (event) => {
      const speed = turned(event.x, event.y, event.velocityX, event.velocityY);
      const moved = page.get() - at + speed * 0.25;
      // A quarter of the way is enough to mean it.
      const near = moved > 0.25 ? at + 1 : moved < -0.25 ? at - 1 : at;
      page.set(still ? near : withSpring(near, { ...SPIN, velocity: speed }));
      if (near !== at) scheduleOnRN(onChange, near);
    },
  });

  return (
    <GestureDetector gesture={pan}>
      <View style={styles.table}>
        {DISHES.map((dish, index) => (
          <Plate
            key={dish.id}
            dish={dish}
            index={index}
            page={page}
            middle={middle}
            size={size}
            x={x}
          />
        ))}
      </View>
    </GestureDetector>
  );
}

type PlateProps = {
  dish: Dish;
  index: number;
  page: SharedValue<number>;
  middle: SharedValue<number>;
  size: number;
  x: number;
};

function Plate({ dish, index, page, middle, size, x }: PlateProps) {
  const style = useAnimatedStyle(() => {
    const now = page.get();
    // First the plate only turns under the finger, then it lets go and rolls away.
    const part = now - Math.floor(now);
    const slid = Math.floor(now) + part * part * part * (part * (part * 6 - 15) + 10);
    const round = Math.round((index - now) / COUNT) * COUNT;
    const away = slid - (index - round);
    return {
      opacity: Math.abs(away) < 1.1 ? 1 : 0,
      transform: [
        { translateX: x - size / 2 + away * size * 1.06 },
        { translateY: middle.get() - size / 2 },
        { rotate: `${(now - (index - round)) * TURN}rad` },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.plate, { width: size, height: size }, style]}
    >
      <Image alt="" source={dish.picture} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  table: { ...StyleSheet.absoluteFill, overflow: "hidden" },
  plate: { position: "absolute", left: 0, top: 0 },
});
