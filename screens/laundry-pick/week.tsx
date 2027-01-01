import { Shirt, ShoppingBag } from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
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
import { dayName, SHORTEST, WEEK } from "./data";
import { colors, fonts, tight } from "./theme";

const SPRING = { stiffness: 320, damping: 26 };
const LAST = WEEK.length - 1;
const HIGH = 60;

type Props = { out: number; back: number; onDays: (out: number, back: number) => void };

/** One line for the week with two hands on it: the day we fetch the bag and the day it comes back. */
export function Week({ out, back, onDays }: Props) {
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const day = width / WEEK.length;
  const first = useSharedValue(out);
  const second = useSharedValue(back);
  const held = useSharedValue(0);

  useEffect(() => {
    first.set(still ? out : withSpring(out, SPRING));
    second.set(still ? back : withSpring(back, SPRING));
  }, [out, back, still, first, second]);

  /** Moves one hand; the other makes room when it has to. */
  const move = (hand: number, to: number) => {
    if (hand === 1) {
      const next = Math.min(LAST - SHORTEST, Math.max(0, to));
      if (next !== out) onDays(next, Math.max(back, next + SHORTEST));
    } else {
      const next = Math.min(LAST, Math.max(SHORTEST, to));
      if (next !== back) onDays(Math.min(out, next - SHORTEST), next);
    }
  };
  const nearest = (x: number) => {
    "worklet";
    const at = x / day - 0.5;
    return Math.abs(at - first.get()) <= Math.abs(at - second.get()) ? 1 : 2;
  };

  const pan = usePanGesture({
    activeOffsetX: [-4, 4],
    onBegin: (event) => {
      "worklet";
      held.set(nearest(event.x));
    },
    onUpdate: (event) => {
      "worklet";
      scheduleOnRN(move, held.get(), Math.floor(event.x / day));
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      scheduleOnRN(move, nearest(event.x), Math.floor(event.x / day));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const between = useAnimatedStyle(() => ({
    transform: [{ translateX: first.get() * day }],
    width: (second.get() - first.get() + 1) * day,
  }));

  return (
    <View>
      <GestureDetector gesture={gesture} touchAction="pan-y">
        <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={styles.line}>
          <Animated.View style={[styles.between, between]} />
          <Hand
            at={first}
            day={day}
            label="We fetch it"
            value={out}
            onStep={(by) => move(1, out + by)}
          >
            <ShoppingBag size={22} strokeWidth={2.6} color={colors.white} />
          </Hand>
          <Hand
            at={second}
            day={day}
            label="It is back"
            value={back}
            onStep={(by) => move(2, back + by)}
          >
            <Shirt size={22} strokeWidth={2.6} color={colors.white} />
          </Hand>
        </View>
      </GestureDetector>
      <View aria-hidden style={styles.days}>
        {WEEK.map((one, index) => {
          const on = index === out || index === back;
          return (
            <View key={one.name} style={styles.day}>
              <Text allowFontScaling={false} style={[styles.letter, on && styles.on]}>
                {one.name.slice(0, 2)}
              </Text>
              <Text allowFontScaling={false} style={[styles.date, on && styles.on]}>
                {one.date}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

type HandProps = {
  at: SharedValue<number>;
  day: number;
  label: string;
  value: number;
  onStep: (by: number) => void;
  children: ReactNode;
};

function Hand({ at, day, label, value, onStep, children }: HandProps) {
  const place = useAnimatedStyle(() => ({
    transform: [{ translateX: (at.get() + 0.5) * day - HIGH / 2 }],
  }));
  return (
    <Animated.View
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={LAST}
      aria-valuenow={value}
      aria-valuetext={dayName(value)}
      accessibilityValue={{ text: dayName(value) }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(event) =>
        onStep(event.nativeEvent.actionName === "increment" ? 1 : -1)
      }
      style={[styles.hand, place]}
    >
      <View style={styles.disc}>{children}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  line: { height: HIGH, backgroundColor: colors.cloud, borderRadius: HIGH / 2 },
  between: {
    position: "absolute",
    height: HIGH,
    backgroundColor: colors.pink,
    borderRadius: HIGH / 2,
  },
  hand: {
    position: "absolute",
    width: HIGH,
    height: HIGH,
    alignItems: "center",
    justifyContent: "center",
  },
  disc: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.denim,
    borderRadius: 23,
  },
  days: { flexDirection: "row", marginTop: 10 },
  day: { flex: 1, alignItems: "center" },
  letter: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.muted },
  date: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.muted },
  on: { fontFamily: fonts.strong, color: colors.ink },
});
