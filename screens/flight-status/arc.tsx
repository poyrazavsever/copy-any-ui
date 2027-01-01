import { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { PLANE, Plane } from "./plane";
import { colors } from "./theme";

type Props = {
  width: number;
  height: number;
  /** How much of the way is flown, 0 to 1. */
  share: number;
  /** What a screen reader says about the place of the plane. */
  words: string;
  /** Called with a share while you look ahead, and with null when the plane is back. */
  onLook: (share: number | null) => void;
};

const PLANE_WIDE = 124;
const SIDE = 30;
const STAY = 2600;

/** The route as one arc. Drag the plane to see when it is where; let go and it flies back to now. */
export function Arc({ width, height, share, words, onLook }: Props) {
  const still = useReducedMotion();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // A piece of a large circle through both ends, so equal parts of the way are equal turns.
  const chord = width - SIDE * 2;
  const rise = height - PLANE_WIDE * 0.42;
  const radius = (chord * chord) / 4 / (2 * rise) + rise / 2;
  const half = chord / 2 > rise ? Math.asin(chord / 2 / radius) : Math.PI / 2;
  const middle = width / 2;
  const centre = height - rise + radius;

  const at = useSharedValue(share);
  const flown = useSharedValue(share);
  const held = useSharedValue(false);

  useEffect(() => {
    flown.set(share);
    at.set(still ? share : withTiming(share, { duration: 900, easing: Easing.out(Easing.cubic) }));
  }, [share, still, at, flown]);
  useEffect(() => () => clearTimeout(timer.current), []);

  useAnimatedReaction(
    () => (held.get() ? Math.round(at.get() * 190) / 190 : null),
    (now, before) => {
      if (now !== before && before !== undefined) scheduleOnRN(onLook, now);
    },
  );

  const shareAt = (x: number) => {
    "worklet";
    const sine = Math.min(1, Math.max(-1, (x - middle) / radius));
    return Math.min(1, Math.max(0, (Math.asin(sine) / half + 1) / 2));
  };
  const home = () => {
    "worklet";
    held.set(false);
    at.set(still ? flown.get() : withSpring(flown.get(), { stiffness: 90, damping: 18 }));
  };
  const pan = usePanGesture({
    activeOffsetX: [-5, 5],
    failOffsetY: [-14, 14],
    onUpdate: (event) => {
      "worklet";
      held.set(true);
      at.set(shareAt(event.x));
    },
    onFinalize: () => {
      "worklet";
      if (held.get()) home();
    },
  });
  // Without dragging: the plane flies to where you tap, waits, and comes back.
  const look = (to: number) => {
    clearTimeout(timer.current);
    held.set(true);
    at.set(still ? to : withTiming(to, { duration: 500 }));
    timer.current = setTimeout(home, STAY);
  };
  const tap = useTapGesture({
    onDeactivate: (event) => {
      "worklet";
      scheduleOnRN(look, shareAt(event.x));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const fly = useAnimatedStyle(() => {
    const angle = (at.get() * 2 - 1) * half;
    return {
      transform: [
        { translateX: middle + Math.sin(angle) * radius - PLANE_WIDE / 2 },
        {
          translateY:
            centre - Math.cos(angle) * radius - (PLANE_WIDE * PLANE.high) / PLANE.long / 2,
        },
        { rotate: `${angle}rad` },
      ],
    };
  });

  const spot = (part: number) => {
    const angle = (part * 2 - 1) * half;
    return [middle + Math.sin(angle) * radius, centre - Math.cos(angle) * radius] as const;
  };
  const piece = (from: number, to: number) => {
    const [a, b] = [spot(from), spot(to)];
    return `M${a[0]} ${a[1]}A${radius} ${radius} 0 0 1 ${b[0]} ${b[1]}`;
  };
  const [x, y] = spot(share);

  return (
    <GestureDetector gesture={gesture} touchAction="pan-y">
      <View
        accessible
        role="slider"
        aria-label="Place of the plane"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(share * 100)}
        aria-valuetext={words}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          const by = event.nativeEvent.actionName === "increment" ? 0.1 : -0.1;
          look(Math.min(1, Math.max(0, at.get() + by)));
        }}
        style={{ width, height }}
      >
        <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
          <Path
            d={piece(share, 1)}
            stroke={colors.navy}
            strokeWidth={3}
            strokeDasharray="1 10"
            strokeLinecap="round"
            fill="none"
          />
          <Path d={piece(0, share)} stroke={colors.coral} strokeWidth={6} fill="none" />
          <Circle cx={x} cy={y} r={5} fill={colors.cloud} stroke={colors.coral} strokeWidth={3} />
        </Svg>
        <Animated.View style={[styles.plane, fly]}>
          <Plane width={PLANE_WIDE} body={colors.cloud} wing={colors.navy} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({ plane: { position: "absolute", top: 0, left: 0 } });
