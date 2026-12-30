import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  interpolateColor,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { clampEdge, clock, DAY, edgesOf, type Part, SLOT, show } from "./data";
import { colors, fonts, tight, WARMTH } from "./theme";

const HOURS = 62;
const GAP = 4;

type Props = {
  day: Part[];
  height: number;
  chosen: number;
  onChoose: (index: number) => void;
  onUntil: (index: number, to: number) => void;
};

/** One day from morning to morning. Pull the bar between two parts to stretch one of them. */
export function Day({ day, height, chosen, onChoose, onUntil }: Props) {
  const still = useReducedMotion();
  const edges = edgesOf(day);
  const live = useSharedValue(edges);
  const [holding, setHolding] = useState(false);
  const key = edges.join(" ");

  // At rest the blocks sit on half hours; under a finger they follow it exactly.
  useEffect(() => {
    if (holding) return;
    const to = key.split(" ").map(Number);
    live.set(still ? to : withTiming(to, { duration: 200 }));
  }, [key, holding, still, live]);

  return (
    <View style={{ height }}>
      <View role="radiogroup" aria-label="Part of the day" style={StyleSheet.absoluteFill}>
        {day.map((part, i) => (
          <Block
            key={part.name}
            part={part}
            index={i}
            starts={edges[i] ?? 0}
            live={live}
            scale={height / DAY}
            chosen={i === chosen}
            onPress={() => onChoose(i)}
          />
        ))}
      </View>
      {day.slice(0, -1).map((part, i) => (
        <Grip
          key={part.name}
          part={part}
          edge={i + 1}
          live={live}
          scale={height / DAY}
          onHold={(held) => {
            setHolding(held);
            if (held) onChoose(i);
          }}
          onUntil={(to) => onUntil(i, to)}
        />
      ))}
    </View>
  );
}

type BlockProps = {
  part: Part;
  index: number;
  starts: number;
  live: SharedValue<number[]>;
  scale: number;
  chosen: boolean;
  onPress: () => void;
};

function Block({ part, index, starts, live, scale, chosen, onPress }: BlockProps) {
  const place = useAnimatedStyle(() => {
    const now = live.get();
    const from = now[index] ?? 0;
    return {
      top: (from - (now[0] ?? 0)) * scale,
      height: ((now[index + 1] ?? 0) - from) * scale - GAP,
    };
  });
  return (
    <Animated.View style={[styles.block, place]}>
      <Text maxFontSizeMultiplier={1.1} style={styles.time}>
        {clock(starts)}
      </Text>
      <Pressable
        role="radio"
        aria-checked={chosen}
        aria-label={`${part.name}, ${show(part.degrees)} degrees until ${clock(part.until)}`}
        onPress={onPress}
        style={[
          styles.fill,
          { backgroundColor: interpolateColor(part.degrees, WARMTH.degrees, WARMTH.colors) },
          chosen && { borderColor: colors.ink },
        ]}
      >
        <Text maxFontSizeMultiplier={1.1} style={styles.name}>
          {part.name}
        </Text>
        <Text maxFontSizeMultiplier={1.1} style={styles.degrees}>
          {show(part.degrees)}°
        </Text>
      </Pressable>
    </Animated.View>
  );
}

type GripProps = {
  part: Part;
  edge: number;
  live: SharedValue<number[]>;
  scale: number;
  onHold: (held: boolean) => void;
  onUntil: (to: number) => void;
};

function Grip({ part, edge, live, scale, onHold, onUntil }: GripProps) {
  const from = useSharedValue(0);
  const held = useSharedValue(false);

  useAnimatedReaction(
    () => (held.get() ? Math.round((live.get()[edge] ?? 0) / SLOT) * SLOT : -1),
    (now, before) => {
      if (now >= 0 && now !== before) scheduleOnRN(onUntil, now);
    },
  );
  const pan = usePanGesture({
    minDistance: 0,
    onActivate: () => {
      "worklet";
      from.set(live.get()[edge] ?? 0);
      held.set(true);
      scheduleOnRN(onHold, true);
    },
    onUpdate: (event) => {
      "worklet";
      const now = live.get();
      const to = clampEdge(now, edge, from.get() + event.translationY / scale);
      live.set(now.map((value, i) => (i === edge ? to : value)));
    },
    onFinalize: () => {
      "worklet";
      if (!held.get()) return;
      held.set(false);
      scheduleOnRN(onHold, false);
    },
  });
  const place = useAnimatedStyle(() => ({
    transform: [{ translateY: ((live.get()[edge] ?? 0) - (live.get()[0] ?? 0)) * scale - 24 }],
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        accessible
        accessibilityRole="adjustable"
        aria-label={`End of ${part.name}`}
        aria-valuemin={0}
        aria-valuemax={DAY}
        aria-valuenow={part.until}
        aria-valuetext={clock(part.until)}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          onUntil(part.until + (event.nativeEvent.actionName === "increment" ? SLOT : -SLOT))
        }
        style={[styles.grip, place]}
      >
        <View style={styles.bar} />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  block: { position: "absolute", left: 0, right: 0, flexDirection: "row" },
  time: {
    ...tight,
    width: HOURS,
    paddingTop: 2,
    fontFamily: fonts.body,
    fontSize: 16,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
  fill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    borderWidth: 2.5,
    borderColor: "transparent",
    borderRadius: 20,
  },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
  degrees: { ...tight, fontFamily: fonts.body, fontSize: 24, color: colors.ink },
  grip: {
    position: "absolute",
    top: 0,
    left: "50%",
    width: 72,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  bar: {
    width: 44,
    height: 10,
    backgroundColor: colors.ink,
    borderWidth: 2,
    borderColor: colors.paper,
    borderRadius: 5,
  },
});
