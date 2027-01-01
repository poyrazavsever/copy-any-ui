import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Rect } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { clock, type Part, wave } from "./data";
import { colors } from "./theme";

type Props = {
  part: Part;
  at: number;
  /** How long one second of the part takes, in milliseconds; 0 while it is paused. */
  second: number;
  height: number;
  onSeek: (seconds: number) => void;
};

/** The part as a wave. Drag along it, or tap where you want to be. */
export function Wave({ part, at, second, height, onSeek }: Props) {
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const share = at / part.seconds;
  const done = useSharedValue(share);
  const held = useSharedValue(false);

  // Glides from one second to the next; a jump goes straight there.
  useEffect(() => {
    if (held.get()) return;
    const near = Math.abs(done.get() - share) * part.seconds < 3;
    done.set(
      second && near && !still
        ? withTiming(share, { duration: second, easing: Easing.linear })
        : share,
    );
  }, [share, second, still, part, done, held]);

  const move = (x: number) => {
    "worklet";
    const next = Math.min(1, Math.max(0, x / Math.max(1, width)));
    done.set(next);
    scheduleOnRN(onSeek, Math.min(part.seconds - 1, Math.round(next * part.seconds)));
  };
  const pan = usePanGesture({
    activeOffsetX: [-4, 4],
    failOffsetY: [-16, 16],
    onActivate: (event) => {
      "worklet";
      held.set(true);
      move(event.x);
    },
    onUpdate: (event) => {
      "worklet";
      if (held.get()) move(event.x);
    },
    onFinalize: () => {
      "worklet";
      held.set(false);
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      move(event.x);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);
  const played = useAnimatedStyle(() => ({ width: done.get() * width }));

  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        role="slider"
        tabIndex={0}
        aria-label={`Place in ${part.title}`}
        aria-valuemin={0}
        aria-valuemax={part.seconds}
        aria-valuenow={at}
        aria-valuetext={`${clock(at)} of ${clock(part.seconds)}`}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          onSeek(at + (event.nativeEvent.actionName === "increment" ? 30 : -15))
        }
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={{ height }}
      >
        {width > 0 && (
          <>
            <Bars part={part} width={width} height={height} color={colors.ahead} />
            <Animated.View style={[styles.played, played]}>
              <Bars part={part} width={width} height={height} color={colors.yellow} />
            </Animated.View>
          </>
        )}
      </View>
    </GestureDetector>
  );
}

type BarsProps = { part: Part; width: number; height: number; color: string };

function Bars({ part, width, height, color }: BarsProps) {
  const bars = wave(part);
  const step = width / bars.length;
  const thick = step * 0.58;
  return (
    <Svg width={width} height={height}>
      {bars.map((loud, i) => (
        <Rect
          // biome-ignore lint/suspicious/noArrayIndexKey: bars never change places
          key={i}
          x={i * step + (step - thick) / 2}
          y={(height - loud * height) / 2}
          width={thick}
          height={loud * height}
          rx={thick / 2}
          fill={color}
        />
      ))}
    </Svg>
  );
}

const styles = StyleSheet.create({
  played: { position: "absolute", left: 0, top: 0, bottom: 0, overflow: "hidden" },
});
