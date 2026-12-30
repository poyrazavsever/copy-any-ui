import { Image } from "expo-image";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { fit, PASTRIES, type Pastry } from "./pastries";

const COUNT = PASTRIES.length;
const SLIDE = { stiffness: 150, damping: 20, mass: 1 };

type Props = {
  /** Counts on without end in both directions; the pastry is the rest of `at / COUNT`. */
  at: number;
  onChange: (at: number) => void;
  /** How many were put in the box: the next one grows in each time. */
  sent: number;
  width: number;
  height: number;
};

/** One pastry at a time, as large as the room allows. The row has no first and no last. */
export function Shelf({ at, onChange, sent, width, height }: Props) {
  const still = useReducedMotion();
  const page = useSharedValue(at);
  const from = useSharedValue(at);
  const grow = useSharedValue(1);

  useEffect(() => {
    page.set(still ? at : withSpring(at, SLIDE));
  }, [at, still, page]);

  useEffect(() => {
    if (!sent || still) return;
    grow.set(
      withSequence(
        withTiming(0, { duration: 0 }),
        withTiming(0, { duration: 300 }),
        withSpring(1, { stiffness: 200, damping: 19 }),
      ),
    );
  }, [sent, still, grow]);

  const pan = usePanGesture({
    activeOffsetX: [-10, 10],
    failOffsetY: [-20, 20],
    onActivate: () => {
      from.set(page.get());
    },
    onUpdate: (event) => {
      if (!still) page.set(from.get() - event.translationX / width);
    },
    onDeactivate: (event) => {
      const thrown = from.get() - (event.translationX + event.velocityX * 0.18) / width;
      const near = Math.min(Math.max(Math.round(thrown), at - 1), at + 1);
      if (!still) page.set(withSpring(near, { ...SLIDE, velocity: -event.velocityX / width }));
      if (near !== at) scheduleOnRN(onChange, near);
    },
  });

  return (
    <GestureDetector gesture={pan}>
      <View style={[styles.shelf, { height }]}>
        {PASTRIES.map((pastry, index) => (
          <Big
            key={pastry.id}
            pastry={pastry}
            index={index}
            page={page}
            grow={grow}
            step={width}
            size={fit(pastry.ratio, width - 32, height * 0.94)}
          />
        ))}
      </View>
    </GestureDetector>
  );
}

type BigProps = {
  pastry: Pastry;
  index: number;
  page: SharedValue<number>;
  grow: SharedValue<number>;
  step: number;
  size: number;
};

function Big({ pastry, index, page, grow, step, size }: BigProps) {
  const style = useAnimatedStyle(() => {
    // How far this one is from the middle, the short way round.
    const far = index - page.get();
    const away = far - Math.round(far / COUNT) * COUNT;
    return {
      opacity: Math.abs(away) < 1.2 ? Math.min(1, grow.get() * 4) : 0,
      transform: [
        { translateX: away * step * 1.05 },
        { rotate: `${away * 38}deg` },
        { scale: 0.6 + grow.get() * 0.4 },
      ],
    };
  });

  return (
    <Animated.View pointerEvents="none" style={[styles.big, style]}>
      <Image
        alt=""
        source={pastry.picture}
        style={{ width: size, height: size / pastry.ratio }}
        contentFit="contain"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shelf: { width: "100%" },
  big: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
});
