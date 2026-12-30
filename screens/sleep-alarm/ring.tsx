import { Moon, Sun } from "lucide-react-native";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { colors, fonts, tight } from "./theme";
import { angleOf, clock, DAY, type Grip, length, move, type Night, STEP, turned } from "./time";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const HOURS = Array.from({ length: 12 }, (_, i) => i);

type Props = {
  size: number;
  band: number;
  /** Where the ring is drawn, and the same night in steps of five minutes for the words. */
  night: SharedValue<Night>;
  shown: Night;
  /** Runs on the UI thread when the finger lets go. */
  onRelease: () => void;
  onStep: (grip: Grip, by: number) => void;
};

export function Ring({ size, band, night, shown, onRelease, onStep }: Props) {
  const centre = size / 2;
  const radius = centre - band / 2;
  const around = 2 * Math.PI * radius;
  const grip = useSharedValue<Grip | null>(null);
  const start = useSharedValue<Night>(shown);
  const last = useSharedValue(0);
  const moved = useSharedValue(0);

  const pan = usePanGesture({
    minDistance: 0,
    onBegin: (event) => {
      "worklet";
      const x = event.x - centre;
      const y = event.y - centre;
      const angle = Math.atan2(x, -y);
      const now = night.get();
      const fromBed = turned(angleOf(now.bed), angle);
      const fromUp = turned(angleOf(now.up), angle);
      // Near a handle takes the handle, on the night takes the night, anything else takes nothing.
      const near = ((band * 0.85) / around) * 720;
      const off = Math.abs(Math.hypot(x, y) - radius);
      let taken: Grip | null = null;
      if (off < band * 0.9) {
        if (Math.min(Math.abs(fromBed), Math.abs(fromUp)) < near) {
          taken = Math.abs(fromBed) < Math.abs(fromUp) ? "bed" : "up";
        } else if ((fromBed + 720) % 720 < now.up - now.bed) taken = "night";
      }
      grip.set(taken);
      start.set(now);
      last.set(angle);
      moved.set(0);
    },
    onUpdate: (event) => {
      "worklet";
      const taken = grip.get();
      if (!taken) return;
      const angle = Math.atan2(event.x - centre, centre - event.y);
      // Adding up small turns lets the finger go round past twelve without a jump.
      moved.set(moved.get() + turned(last.get(), angle));
      last.set(angle);
      night.set(move(start.get(), taken, moved.get()));
    },
    onFinalize: () => {
      "worklet";
      if (grip.get()) onRelease();
      grip.set(null);
    },
  });

  const turn = useAnimatedStyle(() => ({
    transform: [{ rotate: `${angleOf(night.get().bed) - Math.PI / 2}rad` }],
  }));
  const arc = useAnimatedProps(() => {
    const { bed, up } = night.get();
    return { strokeDashoffset: around * (1 - (up - bed) / 720) };
  });
  const circle = { cx: centre, cy: centre, r: radius, strokeWidth: band, fill: "none" };
  // Ten hours and more need another digit's room between the 9 and the 3.
  const big = size * (shown.up - shown.bed < 600 ? 0.17 : 0.143);
  const inside = radius - band / 2 - 17;

  return (
    <GestureDetector gesture={pan}>
      <View style={{ width: size, height: size }}>
        <Svg aria-hidden width={size} height={size} style={StyleSheet.absoluteFill}>
          <Circle {...circle} stroke={colors.track} />
          {HOURS.filter((hour) => hour % 3).map((hour) => (
            <Circle
              key={hour}
              cx={centre + Math.sin(angleOf(hour * 60)) * inside}
              cy={centre - Math.cos(angleOf(hour * 60)) * inside}
              r={2}
              fill={colors.muted}
            />
          ))}
        </Svg>
        <Animated.View aria-hidden style={[StyleSheet.absoluteFill, turn]}>
          <Svg width={size} height={size}>
            <AnimatedCircle
              {...circle}
              stroke={colors.night}
              strokeDasharray={[around, around]}
              animatedProps={arc}
            />
          </Svg>
        </Animated.View>
        <View aria-hidden style={StyleSheet.absoluteFill}>
          {[12, 3, 6, 9].map((hour) => (
            <Text
              key={hour}
              allowFontScaling={false}
              style={[
                styles.hour,
                {
                  left: centre + Math.sin(angleOf(hour * 60)) * inside - 15,
                  top: centre - Math.cos(angleOf(hour * 60)) * inside - 10,
                },
              ]}
            >
              {hour}
            </Text>
          ))}
        </View>
        <View style={styles.middle} pointerEvents="none">
          <Text
            role="heading"
            aria-label={`${length(shown)} of sleep`}
            allowFontScaling={false}
            style={[styles.length, { fontSize: big, lineHeight: big * 1.2 }]}
          >
            {length(shown)}
          </Text>
        </View>
        <Handle night={night} grip="bed" shown={shown} radius={radius} band={band} onStep={onStep}>
          <Moon size={band * 0.56} strokeWidth={0} fill={colors.ink} />
        </Handle>
        <Handle night={night} grip="up" shown={shown} radius={radius} band={band} onStep={onStep}>
          <Sun size={band * 0.56} strokeWidth={2.6} color={colors.ink} fill={colors.ink} />
        </Handle>
      </View>
    </GestureDetector>
  );
}

type HandleProps = {
  grip: "bed" | "up";
  night: SharedValue<Night>;
  shown: Night;
  radius: number;
  band: number;
  onStep: (grip: Grip, by: number) => void;
  children: ReactNode;
};

function Handle({ grip, night, shown, radius, band, onStep, children }: HandleProps) {
  const place = useAnimatedStyle(() => {
    const angle = angleOf(night.get()[grip]);
    return {
      transform: [
        { translateX: radius + Math.sin(angle) * radius },
        { translateY: radius - Math.cos(angle) * radius },
      ],
    };
  });
  const minutes = ((shown[grip] % DAY) + DAY) % DAY;
  return (
    <Animated.View
      role="slider"
      accessible
      tabIndex={0}
      aria-label={grip === "bed" ? "Bedtime" : "Wake-up time"}
      aria-valuemin={0}
      aria-valuemax={DAY - STEP}
      aria-valuenow={minutes}
      aria-valuetext={clock(minutes)}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(event) =>
        onStep(grip, event.nativeEvent.actionName === "increment" ? STEP : -STEP)
      }
      style={[
        styles.handle,
        { width: band, height: band, borderRadius: band / 2 },
        { backgroundColor: grip === "bed" ? colors.moon : colors.sun },
        place,
      ]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  middle: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  length: { ...tight, fontFamily: fonts.bold, letterSpacing: -0.6, color: colors.words },
  hour: {
    ...tight,
    position: "absolute",
    width: 30,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 20,
    color: colors.muted,
  },
  handle: {
    position: "absolute",
    top: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
});
