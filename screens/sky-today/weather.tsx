import { Image, type ImageSource } from "expo-image";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Line, Path } from "react-native-svg";
import { MOON, rainAt, SUN } from "./day";
import { colors } from "./theme";

type Room = { width: number; height: number };
type InSky = Room & { hour: SharedValue<number> };

/** Everything that moves in the open part of the sky. `raining` only starts and stops the falling. */
export function Weather({ hour, width, height, raining }: InSky & { raining: boolean }) {
  const room = { hour, width, height };
  const size = Math.min(width * 0.31, height * 0.42);
  return (
    <View aria-hidden pointerEvents="none" style={{ width, height }}>
      <Body {...room} size={size} rise={SUN.rise} set={SUN.set}>
        <View style={{ flex: 1, borderRadius: size, backgroundColor: colors.sun }} />
      </Body>
      <Body {...room} size={size * 0.8} rise={MOON.rise} set={MOON.set}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100">
          <Path d="M58 4A46 46 0 1 0 96 62A38 38 0 0 1 58 4Z" fill={colors.moon} />
        </Svg>
      </Body>
      <Rain {...room} raining={raining} />
      {/* Where each cloud is (its left edge, in screen widths) at certain hours. */}
      <Cloud
        {...room}
        source={require("./pictures/cloud-b.webp")}
        ratio={800 / 214}
        size={0.78}
        y={0.27}
        hours={[6, 13, 16, 17.5, 19.5, 23]}
        path={[0.02, 0.42, 0.8, 1, 0.82, 0.38]}
      />
      <Cloud
        {...room}
        source={require("./pictures/cloud-c.webp")}
        ratio={800 / 392}
        size={1.25}
        y={0.05}
        hours={[6, 15, 18, 21, 22.4]}
        path={[1.3, 1.05, -0.12, -0.42, -1.3]}
      />
      <Cloud
        {...room}
        source={require("./pictures/cloud-a.webp")}
        ratio={800 / 317}
        size={1.08}
        y={0.5}
        hours={[6, 13, 18, 21, 23]}
        path={[-0.72, -0.3, 0.02, 0.3, 0.72]}
      />
    </View>
  );
}

type BodyProps = InSky & { size: number; rise: number; set: number; children: React.ReactNode };

/** The sun or the moon: across the screen from rise to set, highest half-way. */
function Body({ hour, width, height, size, rise, set, children }: BodyProps) {
  const travel = useAnimatedStyle(() => {
    const t = (hour.get() - rise) / (set - rise);
    const low = 1 - 4 * t * (1 - t);
    return {
      opacity: interpolate(t, [-0.02, 0.05, 0.84, 1], [0, 1, 1, 0], "clamp"),
      transform: [
        { translateX: interpolate(t, [0, 1], [-size * 0.2, width - size * 0.8]) },
        { translateY: low * (height - size * 0.9) },
      ],
    };
  });
  return (
    <Animated.View style={[styles.free, { width: size, height: size }, travel]}>
      {children}
    </Animated.View>
  );
}

type CloudProps = InSky & {
  source: ImageSource;
  ratio: number;
  size: number;
  y: number;
  hours: number[];
  path: number[];
};

function Cloud({ hour, width, height, source, ratio, size, y, hours, path }: CloudProps) {
  // Short phones get smaller clouds, so the sun still has sky around it.
  const wide = Math.min(width * size, height * 0.62 * ratio);
  const drift = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(hour.get(), hours, path, "clamp") * width }],
  }));
  const shade = useAnimatedStyle(() => ({
    opacity: Math.max(
      rainAt(hour.get()) * 0.58,
      interpolate(hour.get(), [17, 19, 21, 23], [0, 0.4, 0.66, 0.74], "clamp"),
    ),
  }));
  const box = { width: wide, height: wide / ratio };
  // Never lower than the open sky, where the hour is written.
  const top = Math.min(height * y, height - box.height);
  return (
    <Animated.View style={[styles.free, { top }, box, drift]}>
      <Image alt="" source={source} style={StyleSheet.absoluteFill} />
      <Animated.View style={[StyleSheet.absoluteFill, shade]}>
        <Image alt="" source={source} tintColor={colors.shade} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </Animated.View>
  );
}

/** Where the drops start, as parts of the width and of one tile. The tile repeats downwards. */
const DROPS = Array.from({ length: 34 }, (_, i) => [(i * 0.7549) % 1, (i * 0.5698) % 1] as const);

function Rain({ hour, width, height, raining }: InSky & { raining: boolean }) {
  const still = useReducedMotion();
  const fall = useSharedValue(0);
  const tile = height;

  useEffect(() => {
    if (!raining || still) return;
    fall.set(0);
    fall.set(withRepeat(withTiming(1, { duration: 760, easing: Easing.linear }), -1));
    return () => cancelAnimation(fall);
  }, [raining, still, fall]);

  const seen = useAnimatedStyle(() => ({ opacity: rainAt(hour.get()) }));
  const drop = useAnimatedStyle(() => ({ transform: [{ translateY: (fall.get() - 1) * tile }] }));

  return (
    <Animated.View style={[styles.free, styles.rain, { width, height, top: height * 0.4 }, seen]}>
      <Animated.View style={drop}>
        <Svg width={width} height={tile * 2}>
          {[0, 1].flatMap((copy) =>
            DROPS.map(([x, y]) => (
              <Line
                key={`${copy}-${x}`}
                x1={x * width}
                y1={(copy + y) * tile}
                x2={x * width - 5}
                y2={(copy + y) * tile + 34}
                stroke={colors.rain}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeOpacity={0.6}
              />
            )),
          )}
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  free: { position: "absolute", top: 0, left: 0 },
  rain: { overflow: "hidden" },
});
