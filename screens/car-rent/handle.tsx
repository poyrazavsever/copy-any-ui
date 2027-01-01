import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { DAYS, type Moment, OPEN, SHUT, say } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  name: string;
  moment: Moment;
  /** Width of a day and height of an hour. */
  column: number;
  row: number;
  left: number;
  top: number;
  solid: boolean;
  onMove: (moment: Moment) => void;
};

const SIZE = 46;
const SPRING = { stiffness: 520, damping: 40 };
const WHOLE = SHUT - OPEN;

/** One end of the hire. Drag it over the days and hours; it clicks into full hours. */
export function Handle({ name, moment, column, row, left, top, solid, onMove }: Props) {
  const still = useReducedMotion();
  const home = {
    x: left + (moment.day + 0.5) * column - SIZE / 2,
    y: top + (moment.hour - OPEN) * row - SIZE / 2,
  };
  const x = useSharedValue(home.x);
  const y = useSharedValue(home.y);
  const start = useSharedValue({ x: 0, y: 0 });
  const seen = useSharedValue(0);

  useEffect(() => {
    x.set(still ? home.x : withSpring(home.x, SPRING));
    y.set(still ? home.y : withSpring(home.y, SPRING));
  }, [home.x, home.y, still, x, y]);

  const move = (day: number, hour: number) => onMove({ day, hour });
  const pan = usePanGesture({
    minDistance: 2,
    onActivate: () => {
      "worklet";
      start.set({ x: (moment.day + 0.5) * column, y: (moment.hour - OPEN) * row });
      seen.set(moment.day * 100 + moment.hour);
    },
    onUpdate: (event) => {
      "worklet";
      const day = Math.floor((start.get().x + event.translationX) / column);
      const hour = Math.round((start.get().y + event.translationY) / row);
      const next = {
        day: Math.min(DAYS.length - 1, Math.max(0, day)),
        hour: OPEN + Math.min(WHOLE, Math.max(0, hour)),
      };
      const key = next.day * 100 + next.hour;
      if (key === seen.get()) return;
      seen.set(key);
      scheduleOnRN(move, next.day, next.hour);
    },
  });

  const place = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }],
  }));
  const step = (by: number) => {
    const all = moment.day * (WHOLE + 1) + moment.hour - OPEN + by;
    if (all < 0 || all >= DAYS.length * (WHOLE + 1)) return;
    move(Math.floor(all / (WHOLE + 1)), OPEN + (all % (WHOLE + 1)));
  };

  return (
    <GestureDetector gesture={pan} touchAction="none">
      <Animated.View
        accessible
        role="slider"
        aria-label={name}
        aria-valuemin={0}
        aria-valuemax={DAYS.length * (WHOLE + 1) - 1}
        aria-valuenow={moment.day * (WHOLE + 1) + moment.hour - OPEN}
        aria-valuetext={say(moment)}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          step(event.nativeEvent.actionName === "increment" ? 1 : -1)
        }
        style={[styles.handle, place]}
      >
        <View style={[styles.knob, !solid && styles.open]}>
          <Text maxFontSizeMultiplier={1} style={[styles.word, !solid && { color: colors.petrol }]}>
            {moment.hour}
          </Text>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  handle: { position: "absolute", top: 0, left: 0, width: SIZE, height: SIZE },
  knob: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.petrol,
    borderWidth: 3,
    borderColor: colors.petrol,
    borderRadius: 14,
  },
  open: { backgroundColor: colors.white },
  word: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 19,
    fontVariant: ["tabular-nums"],
    color: colors.white,
  },
});
