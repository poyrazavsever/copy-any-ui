import { Image } from "expo-image";
import { Pressable, StyleSheet } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import type { Material } from "./data";

const SETTLE = { stiffness: 170, damping: 22, mass: 1 };

type Props = {
  material: Material;
  size: number;
  /** Where the sample lies at first, and the room it can move in. */
  x: number;
  y: number;
  width: number;
  height: number;
  layer: number;
  onFront: () => void;
  onOpen: () => void;
};

/** A square of material. Drag it to lay it over the others, touch it to see it close. */
export function Sample({ material, size, x, y, width, height, layer, onFront, onOpen }: Props) {
  const still = useReducedMotion();
  const left = useSharedValue(x);
  const top = useSharedValue(y);
  const fromX = useSharedValue(0);
  const fromY = useSharedValue(0);
  const lift = useSharedValue(0);
  const dragged = useSharedValue(false);

  const pan = usePanGesture({
    minDistance: 6,
    onBegin: () => {
      dragged.set(false);
    },
    onActivate: () => {
      dragged.set(true);
      fromX.set(left.get());
      fromY.set(top.get());
      lift.set(withTiming(1, { duration: 140 }));
    },
    onUpdate: (event) => {
      left.set(fromX.get() + event.translationX);
      top.set(fromY.get() + event.translationY);
    },
    onDeactivate: (event) => {
      // It slides on a little after you let go, and never off the table.
      const throwX = left.get() + (still ? 0 : event.velocityX * 0.08);
      const throwY = top.get() + (still ? 0 : event.velocityY * 0.08);
      const toX = Math.min(Math.max(throwX, 0), width - size);
      const toY = Math.min(Math.max(throwY, 0), height - size);
      left.set(still ? toX : withSpring(toX, SETTLE));
      top.set(still ? toY : withSpring(toY, SETTLE));
      lift.set(withTiming(0, { duration: 260 }));
      scheduleOnRN(onFront);
    },
  });

  const place = useAnimatedStyle(() => ({
    // On top at once while it is held; its layer follows when it is let go.
    zIndex: lift.get() > 0 ? 10 : layer,
    transform: [
      { translateX: left.get() },
      { translateY: top.get() },
      { scale: 1 + (still ? 0 : lift.get() * 0.04) },
    ],
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.sample, { width: size, height: size }, place]}>
        <Pressable
          role="button"
          aria-label={`${material.name}, see it close`}
          onPress={() => {
            // The end of a drag is not a touch.
            if (!dragged.get()) onOpen();
          }}
          style={StyleSheet.absoluteFill}
        >
          <Image
            alt=""
            source={material.photo}
            transition={still ? 0 : 220}
            style={[StyleSheet.absoluteFill, styles.photo]}
          />
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  /** A mouse would drag the picture itself away in a browser. */
  photo: { pointerEvents: "none" },
  sample: {
    position: "absolute",
    top: 0,
    left: 0,
    boxShadow: "0px 10px 22px rgba(38, 30, 20, 0.28), 0px 1px 3px rgba(38, 30, 20, 0.3)",
  },
});
