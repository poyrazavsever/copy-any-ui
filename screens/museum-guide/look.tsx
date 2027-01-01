import { Image } from "expo-image";
import { Minimize2 } from "lucide-react-native";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  GestureDetector,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import type { Painting } from "./data";
import { Mark, type View2D } from "./mark";
import { IconButton } from "./parts";
import type { Paint } from "./theme";

const RATIO = 702 / 900;
const CLOSE = 2.3;
const MOST = 3;

const WHOLE: View2D = { scale: 1, x: 0, y: 0 };

type Props = {
  painting: Painting;
  paint: Paint;
  width: number;
  height: number;
  /** The point that is open, or null for the whole picture. */
  open: number | null;
  onOpen: (point: number | null) => void;
};

/** The painting. Tap a point to go there, double tap or pinch to look close, drag to wander. */
export function Look({ painting, paint, width, height, open, onOpen }: Props) {
  const still = useReducedMotion();
  const wide = Math.min(width, height * RATIO);
  const tall = wide / RATIO;
  const view = useSharedValue<View2D>(WHOLE);
  const from = useSharedValue<View2D>(WHOLE);
  const [near, setNear] = useState(false);

  /** Keeps the picture from leaving its place. */
  const inside = (next: View2D): View2D => {
    "worklet";
    const scale = Math.min(MOST, Math.max(1, next.scale));
    const roomX = Math.max(0, (wide * scale - width) / 2);
    const roomY = Math.max(0, (tall * scale - height) / 2);
    return {
      scale,
      x: Math.min(roomX, Math.max(-roomX, next.x)),
      y: Math.min(roomY, Math.max(-roomY, next.y)),
    };
  };
  const glide = (next: View2D) => {
    "worklet";
    const to = inside(next);
    view.set(still ? to : withTiming(to, { duration: 620, easing: Easing.inOut(Easing.cubic) }));
  };

  const point = open === null ? undefined : painting.points[open];
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a new point or size moves the picture
  useEffect(() => {
    if (!point) return;
    setNear(true);
    glide({
      scale: CLOSE,
      x: (0.5 - point.x) * wide * CLOSE,
      y: (0.5 - point.y) * tall * CLOSE,
    });
  }, [point, wide, tall]);

  const whole = () => {
    glide(WHOLE);
    setNear(false);
    onOpen(null);
  };

  const settle = () => {
    "worklet";
    scheduleOnRN(setNear, view.get().scale > 1.02);
  };
  const pinch = usePinchGesture({
    onBegin: () => {
      "worklet";
      from.set(view.get());
    },
    onUpdate: (event) => {
      "worklet";
      const start = from.get();
      // What lies between the fingers stays there.
      const grow = Math.min(MOST, Math.max(1, start.scale * event.scale)) / start.scale;
      const fx = event.focalX - width / 2;
      const fy = event.focalY - height / 2;
      view.set(
        inside({
          scale: start.scale * grow,
          x: fx - (fx - start.x) * grow,
          y: fy - (fy - start.y) * grow,
        }),
      );
    },
    onDeactivate: settle,
  });
  const pan = usePanGesture({
    minDistance: 6,
    onActivate: () => {
      "worklet";
      from.set(view.get());
    },
    onUpdate: (event) => {
      "worklet";
      const start = from.get();
      // Whole, there is nowhere to wander; with two fingers the pinch decides.
      if (view.get().scale < 1.02 || event.numberOfPointers > 1) return;
      view.set(
        inside({
          scale: view.get().scale,
          x: start.x + event.translationX,
          y: start.y + event.translationY,
        }),
      );
    },
  });
  const twice = useTapGesture({
    numberOfTaps: 2,
    onActivate: (event) => {
      "worklet";
      const close = view.get().scale > 1.02;
      const x = event.x - width / 2;
      const y = event.y - height / 2;
      glide(close ? WHOLE : { scale: CLOSE, x: -x * CLOSE, y: -y * CLOSE });
      scheduleOnRN(setNear, !close);
      if (close) scheduleOnRN(onOpen, null);
    },
  });
  const gesture = useSimultaneousGestures(pinch, pan, twice);

  const picture = useAnimatedStyle(() => {
    const { x, y, scale } = view.get();
    return { transform: [{ translateX: x }, { translateY: y }, { scale }] };
  });

  return (
    <View style={{ width, height, overflow: "hidden" }}>
      <GestureDetector gesture={gesture}>
        <View style={styles.field}>
          <Animated.View style={[styles.picture, { width: wide, height: tall }, picture]}>
            <Image
              source={painting.picture}
              alt={`${painting.title} by ${painting.painter}`}
              contentFit="cover"
              style={styles.fill}
            />
          </Animated.View>
        </View>
      </GestureDetector>
      {painting.points.map((spot, i) => (
        <Mark
          key={spot.text}
          spot={spot}
          name={i + 1}
          on={open === i}
          paint={paint}
          view={view}
          field={{ width, height, wide, tall }}
          onPress={() => (open === i ? whole() : onOpen(i))}
        />
      ))}
      {near && (
        <View style={[styles.out, { backgroundColor: paint.wall }]}>
          <IconButton
            icon={Minimize2}
            label="Show the whole picture"
            paint={paint}
            onPress={whole}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1, alignItems: "center", justifyContent: "center" },
  // The field around it takes the fingers.
  picture: { pointerEvents: "none" },
  fill: { flex: 1 },
  out: { position: "absolute", right: 0, bottom: 0 },
});
