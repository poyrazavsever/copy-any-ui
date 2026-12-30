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
import { MEALS, type Meal } from "./data";
import { Ring } from "./ring";

const ROLL = { stiffness: 130, damping: 20 };

type Props = {
  width: number;
  size: number;
  shares: number[];
  picked: number;
  onPick: (index: number) => void;
};

/** The ring stands still; the plates roll through it, one meal at a time. */
export function Plates({ width, size, shares, picked, onPick }: Props) {
  const still = useReducedMotion();
  const at = useSharedValue(picked);
  const from = useSharedValue(picked);
  const last = MEALS.length - 1;

  useEffect(() => {
    at.set(still ? picked : withSpring(picked, ROLL));
  }, [picked, still, at]);

  const pan = usePanGesture({
    // Sideways only, so the page can still be scrolled with a thumb on the plate.
    activeOffsetX: [-8, 8],
    failOffsetY: [-16, 16],
    onActivate: () => {
      "worklet";
      from.set(at.get());
    },
    onUpdate: (event) => {
      "worklet";
      if (still) return;
      const next = from.get() - event.translationX / width;
      const edge = Math.min(last, Math.max(0, next));
      // Past the first and last meal the plate pulls against a rubber band.
      at.set(edge + (next - edge) * 0.25);
    },
    onDeactivate: (event) => {
      "worklet";
      // A fifth of the way, or a quick flick, is enough for the next meal.
      const moved = -(event.translationX + event.velocityX * 0.2) / width;
      const step = Math.abs(moved) < 0.2 ? 0 : Math.sign(moved);
      const near = Math.min(last, Math.max(0, picked + step));
      if (near !== picked) scheduleOnRN(onPick, near);
      else if (!still) at.set(withSpring(near, ROLL));
    },
  });

  const thick = size * 0.066;
  const plate = size * 0.79;
  return (
    <GestureDetector gesture={pan}>
      <View aria-hidden style={[styles.stage, { width, height: size }]}>
        <Ring size={size} thick={thick} shares={shares} at={at} />
        {MEALS.map((meal, index) => (
          <Plate key={meal.id} meal={meal} index={index} at={at} width={width} size={plate} />
        ))}
      </View>
    </GestureDetector>
  );
}

type PlateProps = {
  meal: Meal;
  index: number;
  at: SharedValue<number>;
  width: number;
  size: number;
};

function Plate({ meal, index, at, width, size }: PlateProps) {
  const roll = useAnimatedStyle(() => {
    const away = index - at.get();
    return {
      transform: [{ translateX: away * width * 1.05 }, { rotate: `${away * 120}deg` }],
    };
  });
  return (
    <Animated.View style={[styles.plate, { width: size, height: size }, roll]}>
      <Image alt="" source={meal.photo} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: "center", justifyContent: "center", overflow: "hidden" },
  plate: { position: "absolute", pointerEvents: "none" },
});
