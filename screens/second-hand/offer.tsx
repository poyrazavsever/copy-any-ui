import { Minus, Plus } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { euros } from "./data";
import { colors, fonts, tight } from "./theme";

const KNOB = 40;
const STEP = 5;
const SETTLE = { stiffness: 320, damping: 26 };

type Props = {
  lowest: number;
  price: number;
  value: number;
  onChange: (value: number) => void;
};

/** Your offer, anywhere between what the seller still takes and what they ask. */
export function Offer({ lowest, price, value, onChange }: Props) {
  const still = useReducedMotion();
  const [wide, setWide] = useState(0);
  const room = Math.max(wide - KNOB, 1);
  const span = Math.max(price - lowest, 1);
  // Only used while a finger is down. At rest the knob stands where the value is.
  const x = useSharedValue(0);
  const held = useSharedValue(false);

  const at = (left: number) => {
    "worklet";
    const part = Math.min(Math.max(left / room, 0), 1);
    return Math.round(lowest + part * span);
  };
  const hold = (left: number) => {
    "worklet";
    x.set(Math.min(Math.max(left, 0), room));
    scheduleOnRN(onChange, at(left));
  };

  const pan = usePanGesture({
    activeOffsetX: [-6, 6],
    failOffsetY: [-14, 14],
    onActivate: (event) => {
      held.set(true);
      hold(event.x - KNOB / 2);
    },
    onUpdate: (event) => hold(event.x - KNOB / 2),
    onFinalize: () => {
      held.set(false);
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      scheduleOnRN(onChange, at(event.x - KNOB / 2));
    },
  });
  const slide = useCompetingGestures(pan, tap);

  const rest = ((value - lowest) / span) * room;
  const knob = useAnimatedStyle(() => ({
    transform: [
      { translateX: held.get() ? x.get() : still ? rest : withSpring(rest, SETTLE) },
      { scale: still ? 1 : withSpring(held.get() ? 1.16 : 1, SETTLE) },
    ],
  }));
  const fill = useAnimatedStyle(() => ({
    width: held.get()
      ? x.get() + KNOB / 2
      : still
        ? rest + KNOB / 2
        : withSpring(rest + KNOB / 2, SETTLE),
  }));

  const step = (by: number) => onChange(Math.min(Math.max(value + by, lowest), price));

  return (
    <View>
      <View style={styles.top}>
        <Text style={styles.ask}>Your offer</Text>
        <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.value}>
          {euros(value)}
        </Text>
      </View>
      <View style={styles.row}>
        <Step way={-1} off={value <= lowest} onPress={() => step(-STEP)} />
        <GestureDetector gesture={slide}>
          <View
            role="slider"
            aria-label="Your offer"
            aria-valuemin={lowest}
            aria-valuemax={price}
            aria-valuenow={value}
            accessibilityValue={{ min: lowest, max: price, now: value, text: euros(value) }}
            accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
            onAccessibilityAction={(event) =>
              step(event.nativeEvent.actionName === "increment" ? STEP : -STEP)
            }
            onLayout={(event) => setWide(event.nativeEvent.layout.width)}
            style={styles.slider}
          >
            <View style={styles.track} />
            {wide > 0 && (
              <>
                <Animated.View style={[styles.track, styles.fill, fill]} />
                <Animated.View style={[styles.knob, knob]} />
              </>
            )}
          </View>
        </GestureDetector>
        <Step way={1} off={value >= price} onPress={() => step(STEP)} />
      </View>
      <View style={styles.ends}>
        <Text style={styles.end}>Lowest {euros(lowest)}</Text>
        <Text style={styles.end}>Asking {euros(price)}</Text>
      </View>
    </View>
  );
}

function Step({ way, off, onPress }: { way: -1 | 1; off: boolean; onPress: () => void }) {
  const Icon = way < 0 ? Minus : Plus;
  return (
    <Pressable
      role="button"
      aria-label={way < 0 ? `Offer ${STEP} less` : `Offer ${STEP} more`}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.step, (pressed || off) && { opacity: 0.4 }]}
    >
      <Icon size={22} strokeWidth={2.6} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
  ask: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
  value: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 38,
    lineHeight: 46,
    letterSpacing: -1.8,
    fontVariant: ["tabular-nums"],
    color: colors.bottle,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 6, marginHorizontal: -10 },
  step: { width: 46, height: 52, alignItems: "center", justifyContent: "center" },
  slider: { flex: 1, height: 52, justifyContent: "center" },
  track: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.mist,
  },
  fill: { right: undefined, backgroundColor: colors.bottle },
  knob: {
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    borderWidth: 5,
    borderColor: colors.bottle,
    backgroundColor: colors.pink,
  },
  ends: { flexDirection: "row", justifyContent: "space-between" },
  end: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.muted },
});
