import { StyleSheet, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import Svg, { G, Line, Polyline } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { onScreen, type Place } from "./course";
import { REACH } from "./data";
import type { Hole } from "./holes";
import { towards } from "./play";
import { between, FIELD, type Spot } from "./shapes";
import { TAG, Tag } from "./tag";
import { colors } from "./theme";

const AnimatedLine = Animated.createAnimatedComponent(Line);
const RING = 48;
const BALL = 14;

type Shared = { x: SharedValue<number>; y: SharedValue<number> };
type Props = {
  hole: Hole;
  ball: Spot;
  /** Tee and every place the ball has been, for the thin line behind you. */
  trail: Spot[];
  aim: Spot;
  at: Shared;
  from: Shared;
  lift: SharedValue<number>;
  place: Place;
  /** No aiming now: the ball is in the air or on the green. */
  quiet: boolean;
  width: number;
  height: number;
  onDrag: (x: number, y: number) => void;
  onAim: (spot: Spot) => void;
};

/** Ball, aim and flag, with the metres between them. Drag anywhere, or tap where you want it. */
export function Aim(props: Props) {
  const { hole, ball, trail, aim, at, from, lift, place, quiet, width, height, onDrag, onAim } =
    props;
  const { k, x: left, y: top } = place;
  const { scale, flag } = hole;
  const start = useSharedValue({ x: 0, y: 0 });
  const reach = REACH / scale;
  const here = { x: ball.x, y: ball.y };

  /** Keeps the aim on the field and within your longest hit. */
  const hold = (x: number, y: number) => {
    "worklet";
    const part = Math.min(1, reach / (between(here, { x, y }) || 1));
    return {
      x: Math.min(FIELD.width - 3, Math.max(3, here.x + (x - here.x) * part)),
      y: Math.min(FIELD.height - 3, Math.max(3, here.y + (y - here.y) * part)),
    };
  };
  const pan = usePanGesture({
    enabled: !quiet,
    minDistance: 3,
    onActivate: () => {
      "worklet";
      start.set({ x: at.x.get(), y: at.y.get() });
    },
    onUpdate: (event) => {
      "worklet";
      // Moves as far as the finger moves, so your thumb never covers the spot.
      const next = hold(
        start.get().x + event.translationX / k,
        start.get().y + event.translationY / k,
      );
      at.x.set(next.x);
      at.y.set(next.y);
      scheduleOnRN(onDrag, next.x, next.y);
    },
  });
  const tap = useTapGesture({
    enabled: !quiet,
    onActivate: (event) => {
      "worklet";
      scheduleOnRN(onAim, hold((event.x - left) / k, (event.y - top) / k));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const first = useAnimatedProps(() => ({
    x1: left + from.x.get() * k,
    y1: top + from.y.get() * k,
    x2: left + at.x.get() * k,
    y2: top + at.y.get() * k,
  }));
  const second = useAnimatedProps(() => ({
    x1: left + at.x.get() * k,
    y1: top + at.y.get() * k,
  }));
  const ring = useAnimatedStyle(() => ({
    transform: [
      { translateX: left + at.x.get() * k - RING / 2 },
      { translateY: top + at.y.get() * k - RING / 2 },
    ],
  }));
  const rest = useAnimatedStyle(() => ({
    transform: [
      { translateX: left + from.x.get() * k - BALL / 2 },
      { translateY: top + from.y.get() * k - BALL / 2 },
      { scale: lift.get() },
    ],
  }));
  /** Halfway along a leg, but never under the ring. */
  const tagAt = (ring: Spot, end: Spot) => {
    "worklet";
    const long = between(ring, end) * k || 1;
    const part = Math.max(0.5, 50 / long);
    const x = left + (ring.x + (end.x - ring.x) * part) * k;
    const y = top + (ring.y + (end.y - ring.y) * part) * k;
    return [
      { translateX: Math.min(width - 44, Math.max(44, x)) - TAG / 2 },
      { translateY: y - 18 },
    ];
  };
  // The shared values are read here, not inside `tagAt`: only then do the labels follow them.
  const near = useAnimatedStyle(() => ({
    transform: tagAt({ x: at.x.get(), y: at.y.get() }, { x: from.x.get(), y: from.y.get() }),
  }));
  const far = useAnimatedStyle(() => ({
    transform: tagAt({ x: at.x.get(), y: at.y.get() }, flag),
  }));

  const out = Math.round(between(ball, aim) * scale);
  const rem = Math.round(between(aim, flag) * scale);
  const step = (by: number) => {
    const spot = out + by < 5 ? aim : towards(hole, ball, aim, out + by);
    onAim(hold(spot.x, spot.y));
  };
  const end = onScreen(place, flag);

  return (
    <GestureDetector gesture={gesture} touchAction="none">
      <View style={StyleSheet.absoluteFill}>
        <Svg aria-hidden width={width} height={height} style={StyleSheet.absoluteFill}>
          <Polyline
            points={trail.map((one) => Object.values(onScreen(place, one)).join(",")).join(" ")}
            fill="none"
            stroke={colors.white}
            strokeWidth={1.5}
            strokeDasharray="3 5"
          />
          <G opacity={quiet ? 0 : 1}>
            <AnimatedLine animatedProps={first} stroke={colors.white} strokeWidth={3} />
            <AnimatedLine
              animatedProps={second}
              x2={end.x}
              y2={end.y}
              stroke={colors.white}
              strokeWidth={3}
              strokeDasharray="7 6"
            />
          </G>
        </Svg>
        <Animated.View style={[styles.ball, rest]} />
        {/* Hidden, not removed, while the ball flies: that way they keep following it. */}
        <View aria-hidden={quiet} style={[styles.layer, quiet && { opacity: 0 }]}>
          <Animated.View
            accessible
            role="slider"
            aria-label="Aim"
            aria-valuemin={0}
            aria-valuemax={REACH}
            aria-valuenow={out}
            aria-valuetext={`${out} metres, then ${rem} to the flag`}
            accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
            onAccessibilityAction={(event) =>
              step(event.nativeEvent.actionName === "increment" ? 5 : -5)
            }
            style={[styles.ring, ring]}
          >
            <View style={styles.dot} />
          </Animated.View>
          <Tag metres={out} style={near} />
          <Tag metres={rem} style={far} off={rem < 12} />
        </View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, pointerEvents: "box-none" },
  ball: {
    position: "absolute",
    top: 0,
    left: 0,
    width: BALL,
    height: BALL,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: BALL / 2,
  },
  ring: {
    position: "absolute",
    top: 0,
    left: 0,
    width: RING,
    height: RING,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.22)",
    borderWidth: 3,
    borderColor: colors.white,
    borderRadius: RING / 2,
  },
  dot: { width: 8, height: 8, backgroundColor: colors.red, borderRadius: 4 },
});
