import { type ReactNode, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedProps, useSharedValue } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { type Point, settle } from "./line";
import { colors, PEN } from "./theme";

const Wet = Animated.createAnimatedComponent(Path);
const NOTHING = "M-99 -99";
/** How closely the line follows the finger: 1 is every shake, lower is calmer and later. */
const FOLLOW = 0.75;

type Props = {
  /** The part of the paper that is always in view, in paper units. */
  box: { wide: number; high: number };
  label: string;
  /** Changes when a line was kept; the wet line under the finger is then wiped. */
  kept: unknown;
  onStart?: () => void;
  onLine: (points: Point[]) => void;
  /** Svg under your finger. */
  children: ReactNode;
  /** Lies over the paper; gets what turns paper units into places on the screen. */
  over?: (place: (point: Point) => { x: number; y: number; scale: number }) => ReactNode;
};

/** Paper. The line under the finger is made on the UI thread, so React never holds it up. */
export function Canvas({ box, label, kept, onStart, onLine, children, over }: Props) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const scale = Math.min(size.width / box.wide, size.height / box.high) || 1;
  const left = (size.width / scale - box.wide) / 2;
  const top = (size.height / scale - box.high) / 2;

  /** x, y, x, y… of the line being drawn, and the same line as a path that only grows. */
  const points = useSharedValue<number[]>([]);
  const path = useSharedValue("");
  const tail = useSharedValue("");
  const down = useSharedValue(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the kept line is painted now, so the wet one can go
  useEffect(() => {
    if (down.get()) return;
    path.set("");
    tail.set("");
  }, [kept, down, path, tail]);

  const keep = (flat: number[]) => {
    const line: Point[] = [];
    for (let i = 0; i < flat.length; i += 2) line.push([flat[i], flat[i + 1]]);
    onLine(settle(line));
  };

  const pan = usePanGesture({
    minDistance: 0,
    maxPointers: 1,
    onBegin: (event) => {
      "worklet";
      const x = event.x / scale - left;
      const y = event.y / scale - top;
      down.set(true);
      points.set([x, y]);
      path.set(`M${x.toFixed(1)} ${y.toFixed(1)}`);
      tail.set("l0.1 0");
      if (onStart) scheduleOnRN(onStart);
    },
    onUpdate: (event) => {
      "worklet";
      const list = points.get();
      const [ax, ay] = [list[list.length - 2], list[list.length - 1]];
      const x = ax + (event.x / scale - left - ax) * FOLLOW;
      const y = ay + (event.y / scale - top - ay) * FOLLOW;
      if (Math.hypot(x - ax, y - ay) < 1.2) return;
      points.modify((now) => {
        "worklet";
        now.push(x, y);
        return now;
      });
      // The last point bends the line, the middle to the new one is where it is so far.
      const mid = `${((ax + x) / 2).toFixed(1)} ${((ay + y) / 2).toFixed(1)}`;
      path.set(`${path.get()}Q${ax.toFixed(1)} ${ay.toFixed(1)} ${mid}`);
      tail.set(`L${x.toFixed(1)} ${y.toFixed(1)}`);
    },
    onFinalize: () => {
      "worklet";
      if (!down.get()) return;
      down.set(false);
      scheduleOnRN(keep, points.get().slice());
    },
  });

  const wet = useAnimatedProps(() => ({ d: path.get() ? path.get() + tail.get() : NOTHING }));
  const ready = size.width > 0;

  return (
    <GestureDetector gesture={pan}>
      <View
        role="img"
        aria-label={label}
        collapsable={false}
        onLayout={(event) => setSize(event.nativeEvent.layout)}
        style={styles.paper}
      >
        {ready && (
          <Svg
            width={size.width}
            height={size.height}
            viewBox={`${-left} ${-top} ${size.width / scale} ${size.height / scale}`}
            style={styles.svg}
          >
            {children}
            <Wet
              animatedProps={wet}
              fill="none"
              stroke={colors.line}
              strokeWidth={PEN}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        )}
        {ready && over?.(([x, y]) => ({ x: (x + left) * scale, y: (y + top) * scale, scale }))}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  paper: { flex: 1, overflow: "hidden" },
  svg: { position: "absolute", top: 0, left: 0, pointerEvents: "none" },
});
