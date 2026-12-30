import { StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import Svg, { Circle, Line } from "react-native-svg";
import { type Block, clock, DAY, type Grip, length, type Span, STEP, shift } from "./data";
import { colors, fonts, tight } from "./theme";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const FULL = Math.PI * 2;

type Props = {
  size: number;
  band: number;
  /** Where the arc is drawn, and the same time in quarters of an hour for the words. */
  live: SharedValue<Span>;
  shown: Span;
  busy: Block[];
  blocked: boolean;
  /** Both run on the UI thread. */
  onMove: () => void;
  onRelease: () => void;
  onStep: (grip: Grip, by: number) => void;
};

/** One day: midnight on top, noon at the bottom. Pull either bar, or the arc between them. */
export function Ring(props: Props) {
  const { size, band, live, shown, busy, blocked, onMove, onRelease, onStep } = props;
  const centre = size / 2;
  // Leaves room for the bars, which stand out a little on both sides.
  const radius = centre - band / 2 - 6;
  const around = FULL * radius;
  const grip = useSharedValue<Grip | null>(null);
  const start = useSharedValue<Span>(shown);
  const last = useSharedValue(0);
  const moved = useSharedValue(0);

  const pan = usePanGesture({
    minDistance: 0,
    onBegin: (event) => {
      "worklet";
      const x = event.x - centre;
      const y = event.y - centre;
      const minute = ((Math.atan2(x, -y) / FULL) * DAY + DAY) % DAY;
      const now = live.get();
      /** How far one minute is from another on the ring, the short way. */
      const apart = (a: number, b: number) => {
        const way = Math.abs(a - b) % DAY;
        return Math.min(way, DAY - way);
      };
      const fromStart = apart(minute, now.from);
      const fromEnd = apart(minute, now.to);
      // Leaves the middle of a short block free to take hold of all of it.
      const near = Math.min((30 / around) * DAY, (now.to - now.from) * 0.32);
      let taken: Grip | null = null;
      if (Math.abs(Math.hypot(x, y) - radius) < band) {
        const within = minute > now.from && minute < now.to;
        const reach = within ? near : (30 / around) * DAY;
        // A whole day has both bars at midnight: right of it is the start, left of it the end.
        const first = now.to - now.from === DAY ? minute < DAY / 2 : fromStart < fromEnd;
        if (Math.min(fromStart, fromEnd) < reach) taken = first ? "from" : "to";
        else if (within) taken = "both";
      }
      grip.set(taken);
      start.set(now);
      last.set(minute);
      moved.set(0);
    },
    onUpdate: (event) => {
      "worklet";
      const taken = grip.get();
      if (!taken) return;
      const minute = (Math.atan2(event.x - centre, centre - event.y) / FULL) * DAY;
      // Adding up small turns keeps the bar from jumping where midnight meets midnight.
      const step = ((((minute - last.get() + DAY / 2) % DAY) + DAY) % DAY) - DAY / 2;
      moved.set(moved.get() + step);
      last.set(minute);
      live.set(shift(start.get(), taken, moved.get()));
      onMove();
    },
    onFinalize: () => {
      "worklet";
      if (grip.get()) onRelease();
      grip.set(null);
    },
  });

  const turn = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(live.get().from / DAY) * 360 - 90}deg` }],
  }));
  const arc = useAnimatedProps(() => ({
    strokeDashoffset: around * (1 - (live.get().to - live.get().from) / DAY),
  }));
  const circle = { cx: centre, cy: centre, r: radius, strokeWidth: band, fill: "none" };
  const inside = radius - band / 2;
  const big = size * 0.155;
  const at = (hour: number, from: number) => ({
    x: centre + Math.sin((hour / 24) * FULL) * from,
    y: centre - Math.cos((hour / 24) * FULL) * from,
  });

  return (
    <GestureDetector gesture={pan}>
      <View style={{ width: size, height: size }}>
        <Svg aria-hidden width={size} height={size} style={StyleSheet.absoluteFill}>
          <Circle {...circle} stroke={colors.track} />
          {HOURS.filter((hour) => hour % 6).map((hour) => {
            const a = at(hour, inside - 10);
            const b = at(hour, inside - 16);
            const ends = { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
            return <Line key={hour} {...ends} stroke={colors.taken} strokeWidth={2} />;
          })}
        </Svg>
        {/* A circle starts at three o'clock; a quarter turn back puts midnight on top. */}
        <View aria-hidden style={[StyleSheet.absoluteFill, styles.quarter]}>
          <Svg width={size} height={size}>
            {busy.map((block) => (
              <Circle
                key={block.id}
                {...circle}
                stroke={colors.taken}
                strokeDasharray={[((block.to - block.from) / DAY) * around, around]}
                strokeDashoffset={(-block.from / DAY) * around}
              />
            ))}
          </Svg>
        </View>
        <Animated.View aria-hidden style={[StyleSheet.absoluteFill, turn]}>
          <Svg width={size} height={size}>
            <AnimatedCircle
              {...circle}
              stroke={blocked ? colors.alert : colors.pink}
              strokeDasharray={[around, around]}
              animatedProps={arc}
            />
          </Svg>
        </Animated.View>
        {[0, 6, 12, 18].map((hour) => {
          const { x, y } = at(hour, inside - 20);
          return (
            <Text
              key={hour}
              aria-hidden
              allowFontScaling={false}
              style={[styles.hour, { left: x - 15, top: y - 10 }]}
            >
              {hour}
            </Text>
          );
        })}
        <View style={styles.middle} pointerEvents="none">
          <Text
            allowFontScaling={false}
            style={[styles.length, { fontSize: big, lineHeight: big * 1.2 }]}
          >
            {length(shown.to - shown.from)}
          </Text>
        </View>
        <Bar grip="from" live={live} shown={shown} size={size} band={band} onStep={onStep} />
        <Bar grip="to" live={live} shown={shown} size={size} band={band} onStep={onStep} />
      </View>
    </GestureDetector>
  );
}

type BarProps = Pick<Props, "live" | "shown" | "size" | "band" | "onStep"> & {
  grip: "from" | "to";
};

function Bar({ grip, live, shown, size, band, onStep }: BarProps) {
  const turn = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(live.get()[grip] / DAY) * 360}deg` }],
  }));
  return (
    // A box as large as the ring, turned around its middle, with the bar on top.
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, turn]}>
      <View
        role="slider"
        accessible
        tabIndex={0}
        aria-label={grip === "from" ? "Start" : "End"}
        aria-valuemin={0}
        aria-valuemax={DAY}
        aria-valuenow={shown[grip]}
        aria-valuetext={clock(shown[grip])}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          onStep(grip, event.nativeEvent.actionName === "increment" ? STEP : -STEP)
        }
        style={[styles.reach, { left: size / 2 - 22, height: band + 12 }]}
      >
        <View style={styles.bar} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  quarter: { transform: [{ rotate: "-90deg" }] },
  middle: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  length: { ...tight, fontFamily: fonts.bold, letterSpacing: -1, color: colors.aubergine },
  hour: {
    ...tight,
    position: "absolute",
    width: 30,
    textAlign: "center",
    fontFamily: fonts.medium,
    fontSize: 16,
    lineHeight: 20,
    color: colors.muted,
  },
  reach: { position: "absolute", top: 0, width: 44, minHeight: 44, alignItems: "center" },
  bar: { width: 10, height: "100%", backgroundColor: colors.aubergine, borderRadius: 5 },
});
