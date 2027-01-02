import { useEffect } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { type Geometry, type Spot, under } from "./geometry";
import { colors, fonts, tight } from "./theme";

const GLIDE = { stiffness: 190, damping: 22, mass: 1 };

type Props = {
  name: string;
  place: string;
  at: Geometry;
  spot: Spot;
  picked: boolean;
  /** Sits beside someone they should not sit beside. */
  clashes: boolean;
  /** Wait this long before showing up, or null to be there at once. */
  delay: number | null;
  /** What the name in hand is over; see `under`. */
  over: SharedValue<number>;
  onTap: () => void;
  onDrop: (target: number) => void;
};

/** A name you can pick up. It glides to wherever its place is. */
export function Person(props: Props) {
  const { name, place, at, spot, picked, clashes, delay, over, onTap, onDrop } = props;
  const still = useReducedMotion();
  const x = useSharedValue(spot.x);
  const y = useSharedValue(spot.y);
  const fromX = useSharedValue(0);
  const fromY = useSharedValue(0);
  const touchX = useSharedValue(0);
  const touchY = useSharedValue(0);
  const lift = useSharedValue(0);
  const held = useSharedValue(0);
  const shown = useSharedValue(delay === null || still ? 1 : 0);
  /** 1 from the first move until the next touch, so a drag never ends as a tap. */
  const dragged = useSharedValue(0);

  const home = () => {
    "worklet";
    x.set(still ? spot.x : withSpring(spot.x, GLIDE));
    y.set(still ? spot.y : withSpring(spot.y, GLIDE));
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a new place moves the name.
  useEffect(() => home(), [spot.x, spot.y]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: shows up once.
  useEffect(() => shown.set(withDelay(delay ?? 0, withTiming(1, { duration: 200 }))), []);

  const pan = usePanGesture({
    minDistance: 5,
    onBegin: (event) => {
      "worklet";
      dragged.set(0);
      // From the first touch, not from where the drag was noticed, so the name stays under the finger.
      touchX.set(event.absoluteX);
      touchY.set(event.absoluteY);
    },
    onActivate: () => {
      "worklet";
      dragged.set(1);
      held.set(1);
      fromX.set(x.get());
      fromY.set(y.get());
      lift.set(still ? 1 : withSpring(1, GLIDE));
    },
    onUpdate: (event) => {
      "worklet";
      x.set(fromX.get() + event.absoluteX - touchX.get());
      y.set(fromY.get() + event.absoluteY - touchY.get());
      over.set(under(at, x.get(), y.get()));
    },
    onDeactivate: () => {
      "worklet";
      if (!held.get()) return;
      held.set(0);
      lift.set(still ? 0 : withSpring(0, GLIDE));
      over.set(-1);
      // Back home first; a new place sends it there instead.
      const target = under(at, x.get(), y.get());
      home();
      scheduleOnRN(onDrop, target);
    },
  });

  const move = useAnimatedStyle(() => ({
    zIndex: lift.get() > 0.02 ? 3 : 1,
    opacity: shown.get(),
    transform: [
      { translateX: x.get() - at.seat / 2 },
      { translateY: y.get() - at.seat / 2 },
      { scale: (0.7 + shown.get() * 0.3) * (1 + lift.get() * 0.16) },
    ],
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.spot, move]}>
        <Pressable
          role="button"
          aria-label={`${name}, ${place}${picked ? ", picked" : ""}`}
          onPress={() => !dragged.get() && onTap()}
          style={[
            styles.circle,
            { width: at.seat, height: at.seat, borderRadius: at.seat / 2 },
            clashes && { borderColor: colors.poppy },
            picked && { borderColor: colors.poppy, backgroundColor: colors.poppy },
          ]}
        >
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1.1}
            style={[
              styles.name,
              { fontSize: at.seat < 56 ? 13 : 15 },
              picked && { color: colors.onPoppy },
            ]}
          >
            {name}
          </Text>
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  spot: { position: "absolute", left: 0, top: 0 },
  circle: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    borderWidth: 2.5,
    borderColor: colors.white,
  },
  name: { ...tight, fontFamily: fonts.strong, color: colors.ink },
});
