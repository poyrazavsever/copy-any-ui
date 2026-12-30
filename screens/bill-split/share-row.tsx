import { StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { BILL, type Friend, money, rebalance } from "./data";
import { Face } from "./parts";
import { colors, fonts, tight } from "./theme";

/** A finger moves in steps of fifty cents. */
const STEP = 50 / BILL.cents;

type Props = {
  friend?: Friend;
  index: number;
  parts: SharedValue<number[]>;
  /** The jump that may still be under way; a finger stops it. */
  run: SharedValue<number>;
  /** The largest share a bar can show, 0 to 1. */
  most: number;
  width: number;
  thumb: number;
  cents: number;
  onDrag: (parts: number[]) => void;
  onStep: (to: number) => void;
};

/** One person's bar with the face at its end. Moving a face moves all the others the other way. */
export function ShareRow(props: Props) {
  const { friend, index, parts, most, width, thumb, run, cents, onDrag, onStep } = props;
  const still = useReducedMotion();
  const grown = useSharedValue(1);
  const from = useSharedValue<number[]>([]);
  const room = width - thumb;

  const pan = usePanGesture({
    activeOffsetX: [-5, 5],
    failOffsetY: [-12, 12],
    onActivate: () => {
      "worklet";
      cancelAnimation(run);
      from.set(parts.get());
      if (!still) grown.set(withSpring(1.14, { stiffness: 300, damping: 16 }));
    },
    onUpdate: (event) => {
      "worklet";
      const start = from.get()[index] ?? 0;
      const raw = start + (event.translationX / room) * most;
      const to = Math.min(most, Math.max(0, Math.round(raw / STEP) * STEP));
      const next = rebalance(from.get(), index, to, most);
      parts.set(next);
      scheduleOnRN(onDrag, next);
    },
    onFinalize: () => {
      "worklet";
      grown.set(withSpring(1, { stiffness: 300, damping: 18 }));
    },
  });
  // A tap on the bar moves the face there.
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      const raw = ((event.x - thumb / 2) / room) * most;
      scheduleOnRN(onStep, Math.min(most, Math.max(0, Math.round(raw / STEP) * STEP)));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const at = useDerivedValue(
    () => Math.max(0, Math.min(1, (parts.get()[index] ?? 0) / most)) * room,
  );
  const bar = useAnimatedStyle(() => ({ width: at.get() + thumb }));
  const face = useAnimatedStyle(() => ({
    transform: [{ translateX: at.get() }, { scale: grown.get() }],
  }));

  const name = friend?.name ?? "You";
  const amount = money(cents);
  return (
    <View style={styles.row}>
      <View style={styles.words}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.amount}>{amount}</Text>
      </View>
      <GestureDetector gesture={gesture}>
        <View
          role="slider"
          accessible
          tabIndex={0}
          aria-label={`${name}, share`}
          aria-valuemin={0}
          aria-valuemax={Math.round((most * BILL.cents) / 100)}
          aria-valuenow={Math.round(cents / 100)}
          aria-valuetext={amount}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) => {
            const by = event.nativeEvent.actionName === "increment" ? 2 * STEP : -2 * STEP;
            onStep(Math.min(most, Math.max(0, cents / BILL.cents + by)));
          }}
          style={[styles.track, { height: thumb, borderRadius: thumb / 2 }]}
        >
          <Animated.View style={[styles.bar, { height: thumb, borderRadius: thumb / 2 }, bar]} />
          <Animated.View style={[styles.face, face]}>
            <Face friend={friend} size={thumb} ground={colors.tangerineDeep} />
          </Animated.View>
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: 6 },
  words: { flexDirection: "row", justifyContent: "space-between" },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.brown },
  amount: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 24,
    fontVariant: ["tabular-nums"],
    color: colors.brown,
  },
  track: { backgroundColor: colors.creamDeep },
  bar: { position: "absolute", top: 0, left: 0, backgroundColor: colors.tangerine },
  face: { position: "absolute", top: 0, left: 0 },
});
