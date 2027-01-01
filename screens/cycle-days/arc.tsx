import { type ReactNode, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { colors } from "./theme";

/** Half of the arc, in degrees from the top. The rest stays open at the bottom. */
const HALF = 128;
const SETTLE = { stiffness: 260, damping: 24 };

export type Kind = "bled" | "past" | "ahead";

type Props = {
  size: number;
  /** One per day of the cycle. */
  kinds: Kind[];
  /** Counted from 1. */
  day: number;
  today: number;
  label: string;
  onDay: (day: number) => void;
  children: ReactNode;
};

/** The cycle as an open arc of days. Slide along it; the days swell under your finger. */
export function Arc({ size, kinds, day, today, label, onDay, children }: Props) {
  const still = useReducedMotion();
  const last = kinds.length - 1;
  const dot = Math.min(size * 0.05, 18);
  const radius = size / 2 - dot * 1.2;
  const at = useSharedValue(day - 1);
  const held = useSharedValue(false);

  useEffect(() => {
    if (!held.get()) at.set(still ? day - 1 : withSpring(day - 1, SETTLE));
  }, [day, still, at, held]);

  const find = (x: number, y: number) => {
    "worklet";
    const angle = (Math.atan2(x - size / 2, size / 2 - y) * 180) / Math.PI;
    const part = (Math.min(Math.max(angle, -HALF), HALF) + HALF) / (HALF * 2);
    return part * last;
  };
  const follow = (x: number, y: number) => {
    "worklet";
    const to = find(x, y);
    // In the open part the finger would jump from one end to the other.
    if (Math.abs(to - at.get()) > last * 0.6) return;
    at.set(to);
    scheduleOnRN(onDay, Math.round(to) + 1);
  };
  const pan = usePanGesture({
    activeOffsetX: [-5, 5],
    failOffsetY: [-22, 22],
    onActivate: (event) => {
      held.set(true);
      at.set(find(event.x, event.y));
    },
    onUpdate: (event) => follow(event.x, event.y),
    onFinalize: () => {
      if (!held.get()) return;
      held.set(false);
      at.set(still ? Math.round(at.get()) : withSpring(Math.round(at.get()), SETTLE));
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      scheduleOnRN(onDay, Math.round(find(event.x, event.y)) + 1);
    },
  });
  const slide = useCompetingGestures(pan, tap);

  const place = (index: number, far = radius) => {
    const angle = (((index / last) * 2 - 1) * HALF * Math.PI) / 180;
    return { left: size / 2 + Math.sin(angle) * far, top: size / 2 - Math.cos(angle) * far };
  };
  const height = size / 2 + radius * -Math.cos((HALF * Math.PI) / 180) + dot * 1.4;

  return (
    <View style={{ width: size, height }}>
      <View style={[styles.middle, { height: size }]}>{children}</View>
      <GestureDetector gesture={slide}>
        <View
          role="slider"
          aria-label="Day of the cycle"
          aria-valuemin={1}
          aria-valuemax={kinds.length}
          aria-valuenow={day}
          aria-valuetext={label}
          accessibilityValue={{ text: label }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) => {
            const by = event.nativeEvent.actionName === "increment" ? 1 : -1;
            onDay(Math.min(Math.max(day + by, 1), kinds.length));
          }}
          style={StyleSheet.absoluteFill}
        >
          {kinds.map((kind, index) => (
            <Dot
              // biome-ignore lint/suspicious/noArrayIndexKey: the index is the day
              key={index}
              index={index}
              at={at}
              kind={kind}
              now={index === today - 1}
              size={dot}
              {...place(index)}
            />
          ))}
        </View>
      </GestureDetector>
    </View>
  );
}

type DotProps = {
  index: number;
  at: SharedValue<number>;
  kind: Kind;
  now: boolean;
  size: number;
  left: number;
  top: number;
};

function Dot({ index, at, kind, now, size, left, top }: DotProps) {
  const swell = useAnimatedStyle(() => {
    const near = Math.max(1 - Math.abs(index - at.get()) / 1.5, 0);
    return { transform: [{ scale: 1 + near * near * 0.75 }], zIndex: Math.round(near * 10) };
  });
  return (
    <Animated.View
      style={[
        styles.dot,
        { left, top, width: size, height: size, borderRadius: size / 2, margin: -size / 2 },
        { backgroundColor: COLOR[kind] },
        now && styles.now,
        swell,
      ]}
    />
  );
}

const COLOR: Record<Kind, string> = {
  bled: colors.plum,
  past: colors.rose,
  ahead: colors.cream,
};

const styles = StyleSheet.create({
  middle: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: { position: "absolute" },
  now: { borderWidth: 3, borderColor: colors.plum },
});
