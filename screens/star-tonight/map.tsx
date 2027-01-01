import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { circle, clock, dotOf, NIGHT, onMap } from "./sky";
import { ALONE, FIGURES, STARS, type Star, type StarId } from "./stars";
import { fonts, tight, useLook } from "./theme";

const MovingPath = Animated.createAnimatedComponent(Path);
const ALL: Star[] = Object.values(STARS);
const pathOf = (lines: StarId[][]) => lines.map((line) => line.map((id): Star => STARS[id]));
const EVERY = pathOf(FIGURES.flatMap((one) => one.lines));
const STEP = 5;

/** The middle of the stars of a figure, to hang its name on. */
const middle = (ids: StarId[]): Star => {
  const stars = [...new Set(ids)].map((id): Star => STARS[id]);
  const sum = (at: 0 | 1) => stars.reduce((all, star) => all + star[at], 0) / stars.length;
  return [sum(0), sum(1), 0];
};
const FIGURE_NAMES = FIGURES.map((one) => ({
  id: one.id,
  name: one.name,
  star: middle(one.lines.flat()),
}));

const clamp = (minute: number) => {
  "worklet";
  return Math.min(NIGHT.last, Math.max(NIGHT.first, minute));
};

function drawLines(lines: Star[][], minute: number, radius: number) {
  "worklet";
  let d = "";
  for (const line of lines) {
    let pen = false;
    for (const star of line) {
      const { x, y, up } = onMap(star, minute, radius);
      if (up > 0) d += `${pen ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
      pen = up > 0;
    }
  }
  return d || "M0 0";
}

type Props = {
  size: number;
  minute: number;
  figure: string;
  says: string;
  onMinute: (minute: number) => void;
  onFigure: (id: string) => void;
};

/** The whole sky as a disc. Turn it round the Pole star with your thumb and the hours go by. */
export function SkyMap({ size, minute, figure, says, onMinute, onFigure }: Props) {
  const still = useReducedMotion();
  const look = useLook();
  const radius = size / 2;
  const at = useSharedValue(minute);
  const held = useSharedValue(false);
  const before = useSharedValue(0);
  const [holding, setHolding] = useState(false);
  const picked = pathOf(FIGURES.find((one) => one.id === figure)?.lines ?? []);

  // Stepped by a button: the sky turns there. Under the thumb it is there already.
  useEffect(() => {
    if (holding || Math.abs(at.get() - minute) < STEP) return;
    at.set(still ? minute : withTiming(minute, { duration: 700 }));
  }, [minute, holding, still, at]);

  useAnimatedReaction(
    () => (held.get() ? Math.round(at.get() / STEP) * STEP : -1),
    (now, last) => {
      if (now >= 0 && now !== last) scheduleOnRN(onMinute, now);
    },
  );

  // The sky turns round the pole, so the angle of the thumb counts from there, not from the middle.
  const pole = radius - ((90 - NIGHT.latitude) / 90) * radius;
  const angle = (x: number, y: number) => {
    "worklet";
    return (Math.atan2(y - pole, x - radius) * 180) / Math.PI;
  };
  const pan = usePanGesture({
    minDistance: 4,
    onActivate: (event) => {
      "worklet";
      before.set(angle(event.x, event.y));
      at.set(at.get());
      held.set(true);
      scheduleOnRN(setHolding, true);
    },
    onUpdate: (event) => {
      "worklet";
      const now = angle(event.x, event.y);
      const by = ((now - before.get() + 540) % 360) - 180;
      before.set(now);
      // 15 degrees are an hour, against the clock.
      at.set(clamp(at.get() - by * 4));
    },
    onFinalize: () => {
      "worklet";
      held.set(false);
      scheduleOnRN(setHolding, false);
    },
  });

  const pick = (x: number, y: number) => {
    let [best, near] = ["", 46];
    for (const one of FIGURES)
      for (const id of one.lines.flat()) {
        const star = onMap(STARS[id], minute, radius);
        const far = Math.hypot(star.x - x, star.y - y);
        if (star.up > 0 && far < near) [best, near] = [one.id, far];
      }
    if (best) onFigure(best);
  };
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      scheduleOnRN(pick, event.x, event.y);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const stars = useAnimatedProps(() => {
    let d = "";
    for (const star of ALL) {
      const { x, y, up } = onMap(star, at.get(), radius);
      if (up > 0) d += circle(x, y, dotOf(star[2]));
    }
    return { d };
  });
  const faint = useAnimatedProps(() => ({ d: drawLines(EVERY, at.get(), radius) }));
  const strong = useAnimatedProps(() => ({ d: drawLines(picked, at.get(), radius) }));

  return (
    <GestureDetector gesture={gesture} touchAction="none">
      <View
        role="slider"
        accessible
        tabIndex={0}
        aria-label="Sky map, turn by hour"
        aria-valuemin={NIGHT.first}
        aria-valuemax={NIGHT.last}
        aria-valuenow={minute}
        aria-valuetext={`${clock(minute)}. ${says}`}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          onMinute(clamp(minute + (event.nativeEvent.actionName === "increment" ? 30 : -30)))
        }
        style={{ width: size, height: size }}
      >
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <Circle cx={radius} cy={radius} r={radius} fill={look.disc} />
          <MovingPath animatedProps={faint} stroke={look.line} strokeWidth={1.2} fill="none" />
          <MovingPath
            animatedProps={strong}
            stroke={look.red}
            strokeWidth={2.2}
            strokeLinejoin="round"
            fill="none"
          />
          <MovingPath animatedProps={stars} fill={look.ice} />
        </Svg>
        {FIGURE_NAMES.filter(({ id }) => id === figure).map(({ id, ...one }) => (
          <Name key={id} {...one} at={at} radius={radius} on />
        ))}
        {ALONE.map(({ star, name }) => (
          <Name key={star} name={name} star={STARS[star]} at={at} radius={radius} on={false} />
        ))}
      </View>
    </GestureDetector>
  );
}

type NameProps = { name: string; star: Star; at: SharedValue<number>; radius: number; on: boolean };

function Name({ name, star, at, radius, on }: NameProps) {
  const look = useLook();
  const move = useAnimatedStyle(() => {
    const { x, y, up } = onMap(star, at.get(), radius);
    // Names near the rim step inward, so none is cut off; below the horizon they fade.
    const inside = Math.min(radius * 2 - 48, Math.max(48, x));
    return {
      opacity: Math.min(1, Math.max(0, (up - 3) / 8)),
      transform: [{ translateX: inside - 60 }, { translateY: y + (on ? 26 : 9) }],
    };
  });
  return (
    <Animated.View pointerEvents="none" aria-hidden style={[styles.name, move]}>
      <Text
        maxFontSizeMultiplier={1}
        style={[
          styles.word,
          { color: on ? look.red : look.muted },
          on && { fontFamily: fonts.strong },
        ]}
      >
        {name}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  name: { position: "absolute", left: 0, top: 0, width: 120, alignItems: "center" },
  word: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 18 },
});
