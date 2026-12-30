import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { LONGEST, STEP, slice } from "./data";
import { colors } from "./theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);
/** Every five minutes, but none on top, where the slice begins. */
const DOTS = Array.from({ length: 11 }, (_, i) => ((i + 1) / 12) * Math.PI * 2);
const KNOB = 44;

type Props = {
  size: number;
  /** Minutes on the disc. Runs smoothly, the words below it jump. */
  fill: SharedValue<number>;
  minutes: number;
  open: boolean;
  onSet: (minutes: number) => void;
};

/** A full disc is an hour. While it is `open` its edge can be pulled around. */
export function Disc({ size, fill, minutes, open, onSet }: Props) {
  const centre = size / 2;
  const radius = centre - KNOB / 2;
  const held = useSharedValue(false);
  const last = useSharedValue(0);
  const told = useSharedValue(minutes);

  const pan = usePanGesture({
    enabled: open,
    minDistance: 0,
    onBegin: (event) => {
      "worklet";
      const x = event.x - centre;
      const y = event.y - centre;
      const angle = (fill.get() / LONGEST) * Math.PI * 2;
      const off = Math.hypot(x - Math.sin(angle) * radius, y + Math.cos(angle) * radius);
      // The knob, with some room around it for the thumb.
      held.set(off < KNOB);
      last.set(Math.atan2(x, -y));
      told.set(minutes);
    },
    onUpdate: (event) => {
      "worklet";
      if (!held.get()) return;
      const angle = Math.atan2(event.x - centre, centre - event.y);
      const full = Math.PI * 2;
      // Small turns added up, so past the hour it stops instead of starting over.
      const step = ((((angle - last.get() + Math.PI) % full) + full) % full) - Math.PI;
      last.set(angle);
      const next = Math.max(STEP, Math.min(LONGEST, fill.get() + (step / full) * LONGEST));
      fill.set(next);
      const round = Math.round(next / STEP) * STEP;
      if (round === told.get()) return;
      told.set(round);
      scheduleOnRN(onSet, round);
    },
    onFinalize: () => {
      "worklet";
      if (held.get()) fill.set(told.get());
      held.set(false);
    },
  });

  const path = useAnimatedProps(() => ({ d: slice(centre, radius, fill.get() / LONGEST) }));
  const turn = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(fill.get() / LONGEST) * 360}deg` }],
  }));

  return (
    <GestureDetector gesture={pan}>
      <View
        role={open ? "slider" : "img"}
        accessible
        tabIndex={open ? 0 : -1}
        aria-label={open ? "Minutes" : `${minutes} minutes left`}
        {...(open && {
          "aria-valuemin": STEP,
          "aria-valuemax": LONGEST,
          "aria-valuenow": minutes,
          "aria-valuetext": `${minutes} minutes`,
        })}
        accessibilityActions={open ? [{ name: "increment" }, { name: "decrement" }] : []}
        onAccessibilityAction={(event) =>
          onSet(minutes + (event.nativeEvent.actionName === "increment" ? STEP : -STEP))
        }
        style={{ width: size, height: size }}
      >
        <Svg aria-hidden width={size} height={size} style={StyleSheet.absoluteFill}>
          <Circle cx={centre} cy={centre} r={radius} fill={colors.shell} />
          {DOTS.map((angle) => (
            <Circle
              key={angle}
              cx={centre + Math.sin(angle) * (radius - 18)}
              cy={centre - Math.cos(angle) * (radius - 18)}
              r={3}
              fill={colors.shellDeep}
            />
          ))}
          <AnimatedPath animatedProps={path} fill={colors.poppy} />
        </Svg>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.arm, turn]}>
          <View style={[styles.knob, !open && styles.closed]} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  arm: { alignItems: "center" },
  knob: {
    width: KNOB,
    height: KNOB,
    backgroundColor: colors.blue,
    borderWidth: 5,
    borderColor: colors.eggshell,
    borderRadius: KNOB / 2,
  },
  /** Small while it runs: nothing to pull at. */
  closed: { transform: [{ scale: 0.55 }] },
});
