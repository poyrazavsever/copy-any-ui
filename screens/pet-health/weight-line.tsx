import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import Svg, { Circle, Line, Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { kilos, MONTHS } from "./data";
import { colors, fonts, tight } from "./theme";

const HIGH = 130;
const SIDE = 26;
const EDGE = 16;

type Props = { weights: number[]; at: number; onAt: (at: number) => void };

/** A year as one line. Slide a finger along it to read any month. */
export function WeightLine({ weights, at, onAt }: Props) {
  const [width, setWidth] = useState(0);
  const seen = useSharedValue(at);
  const last = weights.length - 1;
  const low = Math.min(...weights);
  const span = Math.max(...weights) - low || 1;
  const gap = (width - SIDE * 2) / last;
  const points = weights.map((weight, index) => ({
    x: SIDE + index * gap,
    y: EDGE + (1 - (weight - low) / span) * (HIGH - EDGE * 2),
  }));
  const now = points[at] ?? { x: 0, y: 0 };

  const read = (x: number) => {
    "worklet";
    const next = Math.min(last, Math.max(0, Math.round((x - SIDE) / gap)));
    if (next === seen.get()) return;
    seen.set(next);
    scheduleOnRN(onAt, next);
  };
  const pan = usePanGesture({
    activeOffsetX: [-6, 6],
    failOffsetY: [-14, 14],
    onUpdate: (event) => {
      "worklet";
      read(event.x);
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      read(event.x);
    },
  });
  const step = (by: number) => {
    const next = Math.min(last, Math.max(0, at + by));
    seen.set(next);
    onAt(next);
  };

  return (
    <GestureDetector gesture={useExclusiveGestures(pan, tap)} touchAction="pan-y">
      <View
        accessible
        role="slider"
        aria-label="Weight by month"
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={at}
        aria-valuetext={`${MONTHS[at]}, ${kilos(weights[at] ?? 0)}`}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          step(event.nativeEvent.actionName === "increment" ? 1 : -1)
        }
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        <View style={{ height: HIGH }}>
          {width > 0 && (
            <Svg width={width} height={HIGH}>
              <Line
                x1={now.x}
                x2={now.x}
                y1={now.y}
                y2={HIGH}
                stroke={colors.lilacDeep}
                strokeWidth={3}
              />
              <Path
                d={curve(points)}
                fill="none"
                stroke={colors.cocoa}
                strokeWidth={5}
                strokeLinecap="round"
              />
              <Circle
                cx={now.x}
                cy={now.y}
                r={11}
                fill={colors.orange}
                stroke={colors.cocoa}
                strokeWidth={5}
              />
            </Svg>
          )}
        </View>
        <View aria-hidden style={styles.months}>
          {MONTHS.map((month, index) => (
            <Text
              key={month}
              maxFontSizeMultiplier={1}
              style={[styles.month, index === at && { fontFamily: fonts.bold }]}
            >
              {month.charAt(0)}
            </Text>
          ))}
        </View>
      </View>
    </GestureDetector>
  );
}

/** One soft line through all points: every corner is rounded from its two neighbours. */
function curve(points: { x: number; y: number }[]) {
  return points
    .map((to, index) => {
      const from = points[index - 1];
      if (!from) return `M${to.x} ${to.y}`;
      const before = points[index - 2] ?? from;
      const after = points[index + 1] ?? to;
      const a = `${from.x + (to.x - before.x) / 6} ${from.y + (to.y - before.y) / 6}`;
      const b = `${to.x - (after.x - from.x) / 6} ${to.y - (after.y - from.y) / 6}`;
      return `C${a} ${b} ${to.x} ${to.y}`;
    })
    .join("");
}

const styles = StyleSheet.create({
  months: { flexDirection: "row", paddingHorizontal: 12, paddingTop: 4 },
  month: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 16,
    textAlign: "center",
    color: colors.cocoa,
  },
});
