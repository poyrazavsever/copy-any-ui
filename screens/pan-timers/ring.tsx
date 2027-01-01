import * as Haptics from "expo-haptics";
import { useEffect } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { clock, isDone, type Ring as RingData, TURN } from "./data";
import { colors, fonts, tight } from "./theme";

const Arc = Animated.createAnimatedComponent(Circle);
const KNOB = 26;
const LINE = 13;

/** "White rice" is "Rice" inside a ring. */
const short = (food: string) => {
  const word = food.split(" ").pop() ?? "";
  return word.charAt(0).toUpperCase() + word.slice(1);
};

type Props = {
  ring: RingData;
  size: number;
  picked: boolean;
  onPick: () => void;
  onTurn: (minutes: number) => void;
};

/** One hob ring that is also its own clock. Put a thumb on it and turn. */
export function Ring({ ring, size, picked, onPick, onTurn }: Props) {
  const still = useReducedMotion();
  const centre = size / 2;
  const radius = centre - KNOB / 2;
  const round = Math.PI * 2 * radius;
  const minutes = ring.left / 60;
  const done = isDone(ring);

  const fill = useSharedValue(minutes);
  const held = useSharedValue(false);
  const last = useSharedValue(0);
  const told = useSharedValue(-1);

  useEffect(() => {
    if (held.get()) return;
    // A tick is too small to see; a jump (a new food, one minute more) glides.
    const jump = Math.abs(fill.get() - minutes) > 0.2;
    fill.set(jump && !still ? withTiming(minutes, { duration: 320 }) : minutes);
  }, [minutes, still, held, fill]);

  const tell = (next: number) => {
    onTurn(next);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };
  const pan = usePanGesture({
    minDistance: 3,
    onBegin: () => {
      "worklet";
      scheduleOnRN(onPick);
    },
    onActivate: (event) => {
      "worklet";
      held.set(true);
      last.set(Math.atan2(event.x - centre, centre - event.y));
      told.set(-1);
    },
    onUpdate: (event) => {
      "worklet";
      const full = Math.PI * 2;
      const angle = Math.atan2(event.x - centre, centre - event.y);
      // Small turns added up, so past the hour it stops instead of starting over.
      const by = ((((angle - last.get() + Math.PI) % full) + full) % full) - Math.PI;
      last.set(angle);
      const next = Math.max(0, Math.min(TURN, fill.get() + (by / full) * TURN));
      fill.set(next);
      const whole = Math.round(next);
      if (whole === told.get()) return;
      told.set(whole);
      scheduleOnRN(tell, whole);
    },
    onFinalize: () => {
      "worklet";
      if (held.get() && told.get() >= 0) fill.set(withTiming(told.get(), { duration: 120 }));
      held.set(false);
    },
  });

  const arc = useAnimatedProps(() => ({
    strokeDashoffset: round * (1 - fill.get() / TURN),
    opacity: fill.get() > 0.02 ? 1 : 0,
  }));
  const turn = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(fill.get() / TURN) * 360}deg` }],
  }));

  const ink = done ? colors.night : colors.white;
  const tint = picked ? colors.white : colors.hot;
  const words = ring.minutes === 0 ? "Empty ring" : done ? `${ring.food}, ready` : ring.food;

  return (
    <GestureDetector gesture={pan}>
      <View
        role="slider"
        accessible
        tabIndex={0}
        aria-label={words}
        aria-valuemin={0}
        aria-valuemax={TURN}
        aria-valuenow={Math.ceil(minutes)}
        aria-valuetext={`${Math.ceil(minutes)} minutes`}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }, { name: "activate" }]}
        onAccessibilityAction={(event) => {
          onPick();
          const name = event.nativeEvent.actionName;
          if (name !== "activate") onTurn(Math.ceil(minutes) + (name === "increment" ? 1 : -1));
        }}
        style={[styles.ring, { width: size, height: size }]}
      >
        <Svg aria-hidden width={size} height={size} style={StyleSheet.absoluteFill}>
          <Circle
            cx={centre}
            cy={centre}
            r={radius}
            fill={done ? colors.white : "none"}
            stroke={done ? colors.white : colors.ring}
            strokeWidth={LINE}
          />
          <Arc
            animatedProps={arc}
            cx={centre}
            cy={centre}
            r={radius}
            fill="none"
            stroke={tint}
            strokeOpacity={ring.wait > 0 ? 0.45 : 1}
            strokeWidth={LINE}
            strokeLinecap="round"
            strokeDasharray={[round, round]}
            transform={`rotate(-90 ${centre} ${centre})`}
          />
        </Svg>
        {!done && (
          <Animated.View style={[StyleSheet.absoluteFill, styles.arm, turn]}>
            <View style={[styles.knob, { backgroundColor: tint }]} />
          </Animated.View>
        )}
        <Text
          allowFontScaling={false}
          style={[styles.time, { fontSize: size * 0.2, lineHeight: size * 0.25, color: ink }]}
        >
          {done ? "Ready" : clock(ring.left)}
        </Text>
        {ring.food !== "" && (
          <Text maxFontSizeMultiplier={1} style={[styles.food, { color: ink }]}>
            {short(ring.food)}
          </Text>
        )}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  ring: { alignItems: "center", justifyContent: "center" },
  arm: { alignItems: "center" },
  knob: { width: KNOB, height: KNOB, borderRadius: KNOB / 2 },
  time: { ...tight, letterSpacing: -0.5, fontFamily: fonts.big, fontVariant: ["tabular-nums"] },
  food: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 18 },
});
