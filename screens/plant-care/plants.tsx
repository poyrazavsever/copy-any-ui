import { Image, type ImageSource } from "expo-image";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

const FRAME = 680 / 730;
/** The pot is left of the middle of its picture, to leave room for the shadow. */
const POT = 0.473;
const SLIDE = { stiffness: 120, damping: 19, mass: 1 };
const LEAN = { duration: 620, easing: Easing.inOut(Easing.sin) };

type Props = {
  pictures: ImageSource[];
  /** Counts on without end in both directions. */
  at: number;
  onChange: (at: number) => void;
  watering: boolean;
  /** Goes up with each small pour, for one short nod. */
  nods: number;
  width: number;
};

/** One plant stands in the room, the others wait outside. */
export function Plants({ pictures, at, onChange, watering, nods, width }: Props) {
  const [room, setRoom] = useState(0);
  const still = useReducedMotion();
  const page = useSharedValue(at);
  const from = useSharedValue(at);
  const sway = useSharedValue(0);
  const count = pictures.length;

  useEffect(() => {
    page.set(still ? at : withSpring(at, SLIDE));
  }, [at, still, page]);

  useEffect(() => {
    if (!watering || still) return;
    sway.set(
      withSequence(
        withTiming(1, LEAN),
        withRepeat(withSequence(withTiming(-1, LEAN), withTiming(1, LEAN)), -1),
      ),
    );
    return () => {
      cancelAnimation(sway);
      sway.set(withSpring(0, { stiffness: 60, damping: 5 }));
    };
  }, [watering, still, sway]);

  useEffect(() => {
    if (!nods || still) return;
    sway.set(
      withSequence(
        withTiming(1.1, { duration: 220 }),
        withSpring(0, { stiffness: 60, damping: 5 }),
      ),
    );
  }, [nods, still, sway]);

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

  const size = Math.min(width * 1.2, room * FRAME * 1.04);

  return (
    <GestureDetector gesture={pan}>
      <View style={styles.room} onLayout={(event) => setRoom(event.nativeEvent.layout.height)}>
        {pictures.map((picture, index) => (
          <Plant
            // biome-ignore lint/suspicious/noArrayIndexKey: the row of plants is fixed
            key={index}
            picture={picture}
            index={index}
            count={count}
            page={page}
            sway={sway}
            width={width}
            size={size}
          />
        ))}
      </View>
    </GestureDetector>
  );
}

type PlantProps = {
  picture: ImageSource;
  index: number;
  count: number;
  page: SharedValue<number>;
  sway: SharedValue<number>;
  width: number;
  size: number;
};

function Plant({ picture, index, count, page, sway, width, size }: PlantProps) {
  const style = useAnimatedStyle(() => {
    // How far this one is from the middle, the short way round.
    const far = index - page.get();
    const away = far - Math.round(far / count) * count;
    return {
      opacity: Math.abs(away) < 1.3 ? 1 : 0,
      transform: [
        { translateX: away * width * 1.25 },
        // Leaning back against the slide, like something heavy on a trolley.
        { rotate: `${sway.get() * 1.8 + away * 5}deg` },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.plant,
        { width: size, height: size / FRAME, left: width / 2 - size * POT },
        style,
      ]}
    >
      <Image alt="" source={picture} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  room: { flex: 1, minHeight: 220 },
  plant: { position: "absolute", bottom: 0, transformOrigin: "47% 100%" },
});
