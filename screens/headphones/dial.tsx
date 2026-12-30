import { Image } from "expo-image";
import { type ReactNode, useState } from "react";
import { type LayoutChangeEvent, StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  interpolateColor,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { colors } from "./theme";

/** The groove starts at the lower left and runs three quarters of a circle, clockwise. */
const START = (135 * Math.PI) / 180;
const SWEEP = (270 * Math.PI) / 180;
/** Width of the groove and the knob in it, compared with the radius. */
const GROOVE = 0.34;
/** Diameter of each ring of sound around the headphones, in dials. */
const RINGS = [2.5, 1.85, 1.3];

type Props = {
  /** 0 hears everything, 1 is quiet. Lives on the UI thread. */
  level: SharedValue<number>;
  /** 0 is day, 1 is night. */
  dark: SharedValue<number>;
  percent: number;
  says: string;
  onStep: (by: number) => void;
  /** Sits in the open part of the groove. */
  children: ReactNode;
};

export function Dial({ level, dark, percent, says, onStep, children }: Props) {
  const [box, setBox] = useState({ width: 0, height: 0 });
  const last = useSharedValue(0);
  const side = Math.min(box.width, box.height);
  const radius = side / 2 / (1 + GROOVE / 2);
  const groove = radius * GROOVE;
  const middle = side / 2;

  const angle = (x: number, y: number) => {
    "worklet";
    return Math.atan2(y - box.height / 2, x - box.width / 2);
  };
  const pan = usePanGesture({
    minDistance: 3,
    onActivate: (event) => {
      last.set(angle(event.x, event.y));
    },
    // Counts how far the finger went round, so the knob never jumps to where it was put down.
    onUpdate: (event) => {
      const now = angle(event.x, event.y);
      let turned = now - last.get();
      if (turned > Math.PI) turned -= 2 * Math.PI;
      if (turned < -Math.PI) turned += 2 * Math.PI;
      last.set(now);
      level.set(Math.min(Math.max(level.get() + turned / SWEEP, 0), 1));
    },
  });

  const knob = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(dark.get(), [0.46, 0.54], [colors.onDay, colors.onNight]),
    transform: [
      { translateX: Math.cos(START + level.get() * SWEEP) * radius },
      { translateY: Math.sin(START + level.get() * SWEEP) * radius },
    ],
  }));
  const day = useAnimatedStyle(() => ({ opacity: 1 - dark.get() }));
  const night = useAnimatedStyle(() => ({ opacity: dark.get() }));
  const picture = useAnimatedStyle(() => ({
    transform: [{ rotate: `${-5 + level.get() * 10}deg` }],
  }));

  const point = (at: number) =>
    `${middle + Math.cos(at) * radius} ${middle + Math.sin(at) * radius}`;
  const arc = `M ${point(START)} A ${radius} ${radius} 0 1 1 ${point(START + SWEEP)}`;
  const photo = radius * 1.86;

  return (
    <GestureDetector gesture={pan}>
      <View
        role="slider"
        aria-label="Outside sound"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={says}
        accessibilityValue={{ min: 0, max: 100, now: percent, text: says }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          onStep(event.nativeEvent.actionName === "increment" ? 0.1 : -0.1)
        }
        style={styles.fill}
        onLayout={(event: LayoutChangeEvent) => setBox(event.nativeEvent.layout)}
      >
        {side > 0 && (
          <View style={{ width: side, height: side }}>
            {RINGS.map((ring) => (
              <Ring key={ring} ring={ring} side={side} level={level} dark={dark} />
            ))}
            <Animated.View style={[StyleSheet.absoluteFill, day]}>
              <Groove side={side} arc={arc} color={colors.grooveDay} width={groove} />
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, night]}>
              <Groove side={side} arc={arc} color={colors.grooveNight} width={groove} />
            </Animated.View>
            <Animated.View
              style={[
                styles.piece,
                { left: middle - photo * 0.455, top: middle - photo * 0.575 },
                { width: photo, height: photo },
                picture,
              ]}
            >
              <Image
                alt=""
                source={require("./pictures/day.webp")}
                style={StyleSheet.absoluteFill}
              />
              <Animated.View style={[StyleSheet.absoluteFill, night]}>
                <Image
                  alt=""
                  source={require("./pictures/night.webp")}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>
            </Animated.View>
            <Animated.View
              style={[
                styles.piece,
                { left: middle - groove / 2, top: middle - groove / 2 },
                { width: groove, height: groove, borderRadius: groove / 2 },
                knob,
              ]}
            />
            <View style={[styles.gap, { bottom: groove * 0.1 }]}>{children}</View>
          </View>
        )}
      </View>
    </GestureDetector>
  );
}

function Groove(props: { side: number; arc: string; color: string; width: number }) {
  return (
    <Svg width={props.side} height={props.side}>
      <Path
        d={props.arc}
        stroke={props.color}
        strokeWidth={props.width}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

type RingProps = {
  ring: number;
  side: number;
  level: SharedValue<number>;
  dark: SharedValue<number>;
};

/** The world outside: wide when you hear everything, gone behind the dial when it is quiet. */
function Ring({ ring, side, level, dark }: RingProps) {
  const size = ring * side;
  const style = useAnimatedStyle(() => ({
    opacity: 0.17 - dark.get() * 0.11,
    backgroundColor: interpolateColor(dark.get(), [0, 1], ["#FFFFFF", "#FFC27A"]),
    transform: [{ scale: 1 - level.get() * (1 - 0.8 / ring) }],
  }));
  return (
    <Animated.View
      style={[
        styles.piece,
        { left: (side - size) / 2, top: (side - size) / 2 },
        { width: size, height: size, borderRadius: size / 2 },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, alignItems: "center", justifyContent: "center" },
  piece: { position: "absolute", pointerEvents: "none" },
  gap: { position: "absolute", left: 0, right: 0, alignItems: "center", pointerEvents: "none" },
});
