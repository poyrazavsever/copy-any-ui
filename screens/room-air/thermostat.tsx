import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import {
  type SharedValue,
  useAnimatedReaction,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { clampDegrees, HIGHEST, LOWEST, STEP, show } from "./data";
import { colors, fonts, tight } from "./theme";
import { TURN, Wheel } from "./wheel";

const SETTLE = { stiffness: 220, damping: 26 };

type Props = {
  width: number;
  height: number;
  on: boolean;
  target: number;
  /** The same temperature on the UI thread; the ground takes its colour from it. */
  warmth: SharedValue<number>;
  onTarget: (degrees: number) => void;
};

/** The number and its wheel. Drag up or down anywhere here, or tap a number on the wheel. */
export function Thermostat({ width, height, on, target, warmth, onTarget }: Props) {
  const still = useReducedMotion();
  const held = useSharedValue(false);
  const from = useSharedValue(target);
  const [holding, setHolding] = useState(false);
  const radius = Math.min(height / 2 - 4, 240);
  const seen = Math.min(width * 0.37, radius * 1.1);
  const left = width - seen;
  const size = Math.min((left - 46) / 1.56, height * 0.42, 168);

  const small = { fontSize: size * 0.36, lineHeight: size * 0.4 };

  useEffect(() => {
    if (holding || warmth.get() === target) return;
    warmth.set(still ? target : withSpring(target, SETTLE));
  }, [target, holding, still, warmth]);

  const tell = (degrees: number) => {
    onTarget(degrees);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };
  useAnimatedReaction(
    () => (held.get() ? clampDegrees(warmth.get()) : -1),
    (now, before) => {
      if (now >= 0 && now !== before) scheduleOnRN(tell, now);
    },
  );

  const pan = usePanGesture({
    activeOffsetY: [-4, 4],
    onActivate: () => {
      "worklet";
      from.set(warmth.get());
      warmth.set(warmth.get());
      held.set(true);
      scheduleOnRN(setHolding, true);
    },
    onUpdate: (event) => {
      "worklet";
      // The rim moves exactly with the finger.
      const turned = (event.translationY / radius) * (180 / Math.PI);
      const next = from.get() - turned / TURN;
      warmth.set(Math.min(HIGHEST, Math.max(LOWEST, next)));
    },
    onFinalize: () => {
      "worklet";
      held.set(false);
      scheduleOnRN(setHolding, false);
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      const x = event.x - (left + radius);
      const y = event.y - height / 2;
      if (Math.hypot(x, y) > radius + 8) return;
      const away = (Math.atan2(y, -x) * 180) / Math.PI;
      scheduleOnRN(onTarget, clampDegrees(warmth.get() + away / TURN));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        accessibilityRole="adjustable"
        aria-label="Temperature"
        aria-valuemin={LOWEST}
        aria-valuemax={HIGHEST}
        aria-valuenow={target}
        aria-valuetext={on ? `${show(target)} degrees` : "Off"}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          const by = event.nativeEvent.actionName === "increment" ? STEP : -STEP;
          onTarget(clampDegrees(target + by));
        }}
        style={{ width, height }}
      >
        <View style={[styles.wheel, { left, top: height / 2 - radius }, !on && { opacity: 0.5 }]}>
          <Wheel radius={radius} warmth={warmth} />
        </View>
        <View style={[styles.reading, { width: left }]}>
          <Text
            allowFontScaling={false}
            style={[
              styles.number,
              { fontSize: size, lineHeight: size * 1.1, letterSpacing: -size * 0.06 },
            ]}
          >
            {on ? Math.floor(target) : "Off"}
          </Text>
          {on && (
            <View style={{ height: size * 0.86, justifyContent: "space-between" }}>
              <Text allowFontScaling={false} style={[styles.number, small]}>
                °
              </Text>
              <Text allowFontScaling={false} style={[styles.number, small]}>
                {Number.isInteger(target) ? "" : ".5"}
              </Text>
            </View>
          )}
        </View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  wheel: { position: "absolute", pointerEvents: "none" },
  reading: {
    height: "100%",
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 20,
    pointerEvents: "none",
  },
  number: {
    ...tight,
    fontFamily: fonts.body,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
});
