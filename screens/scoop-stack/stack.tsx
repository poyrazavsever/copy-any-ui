import { Image, type ImageSource } from "expo-image";
import { useEffect, useState } from "react";
import { type LayoutChangeEvent, Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  FadeOutUp,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

/** `sinks`: a scoop without drips sits this much lower, in picture pixels. */
export type Flavour = {
  id: string;
  name: string;
  picture: ImageSource | number;
  sinks?: number;
};
/** `key` keeps two scoops of one flavour apart. Scoops with `falls` drop in, the others are there. */
export type Scoop = { key: number; flavour: Flavour; falls: boolean };

// All pictures share one scale. These are sizes inside them, in picture pixels.
const FRAME = { width: 568, height: 596 };
const CONE = { width: 434, height: 596 };
/** How much of the cone shows above the counter. */
const CONE_SHOWN = 215;
/** From the rim of the cone to the top of the first scoop, and from one scoop to the next. */
const FIRST = 285;
const NEXT = 222;
/** Scoops never land in a perfectly straight line. */
const REST = [
  { x: -4, turn: -1.5 },
  { x: 10, turn: 3 },
  { x: -10, turn: -4 },
];

const FALL = 300;

/** Fills what is left of its parent, and zooms so that one, two or three scoops all fit. */
export function Stack({ scoops, onTakeOff }: { scoops: Scoop[]; onTakeOff: () => void }) {
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const still = useReducedMotion();
  const thump = useSharedValue(0);
  const zoom = useSharedValue(0);

  const fit = (count: number) =>
    Math.min(
      room.height / (CONE_SHOWN + FIRST + NEXT * Math.max(count - 1, 0) + 14),
      (room.width * 0.64) / 400,
    );
  // Drawn at its largest and only ever scaled down, so the pictures stay sharp.
  const unit = fit(1);
  const target = unit > 0 ? fit(scoops.length) / unit : 0;
  const last = scoops.at(-1);

  useEffect(() => {
    if (target === 0) return;
    // The first layout sets the size at once; later ones glide.
    zoom.set(
      still || zoom.get() === 0 ? target : withSpring(target, { stiffness: 170, damping: 20 }),
    );
  }, [target, still, zoom]);

  useEffect(() => {
    if (!last?.falls || still) return;
    thump.set(
      withDelay(
        FALL,
        withSequence(
          withTiming(1, { duration: 80 }),
          withSpring(0, { stiffness: 260, damping: 6, mass: 1 }),
        ),
      ),
    );
  }, [last, still, thump]);

  const whole = useAnimatedStyle(() => ({
    transform: [
      { scale: zoom.get() },
      { rotate: `${thump.get() * 1.6}deg` },
      { scaleX: 1 + thump.get() * 0.03 },
      { scaleY: 1 - thump.get() * 0.05 },
    ],
  }));

  return (
    <View
      style={styles.room}
      onLayout={(event: LayoutChangeEvent) => setRoom(event.nativeEvent.layout)}
    >
      <Animated.View
        style={[styles.stack, { width: FRAME.width * unit, height: room.height }, whole]}
      >
        <Image
          alt=""
          source={require("./pictures/cone.webp")}
          style={{
            position: "absolute",
            left: ((FRAME.width - CONE.width) / 2) * unit,
            bottom: (CONE_SHOWN - CONE.height + 20) * unit,
            width: CONE.width * unit,
            height: CONE.height * unit,
          }}
        />
        {scoops.map((scoop, level) => (
          <ScoopView
            key={scoop.key}
            scoop={scoop}
            level={level}
            top={level === scoops.length - 1}
            unit={unit}
            fall={room.height * 1.6}
            thump={thump}
            onTakeOff={onTakeOff}
          />
        ))}
      </Animated.View>
    </View>
  );
}

type Props = {
  scoop: Scoop;
  level: number;
  top: boolean;
  unit: number;
  fall: number;
  thump: SharedValue<number>;
  onTakeOff: () => void;
};

function ScoopView({ scoop, level, top, unit, fall, thump, onTakeOff }: Props) {
  const still = useReducedMotion();
  const drops = scoop.falls && !still;
  const height = useSharedValue(drops ? 1 : 0);
  const squash = useSharedValue(0);
  const rest = REST[level];

  // Runs once: a scoop falls when it is added, then squashes and wobbles until it sits.
  useEffect(() => {
    if (!drops) return;
    height.set(withTiming(0, { duration: FALL, easing: Easing.in(Easing.quad) }));
    squash.set(
      withDelay(
        FALL,
        withSequence(
          withTiming(1, { duration: 80, easing: Easing.out(Easing.quad) }),
          withSpring(0, { stiffness: 320, damping: 7, mass: 1 }),
        ),
      ),
    );
  }, [drops, height, squash]);

  const body = useAnimatedStyle(() => ({
    transform: [
      { translateY: -height.get() * fall },
      { rotate: `${rest.turn - thump.get() * level * 2}deg` },
      { scaleX: 1 + squash.get() * 0.13 },
      { scaleY: 1 - squash.get() * 0.2 },
    ],
  }));
  // The shadow of the next scoop arrives together with that scoop.
  const shade = useAnimatedStyle(() => ({
    opacity:
      top || still
        ? Number(!top) * 0.8
        : withDelay(FALL - 70, withTiming(0.8, { duration: 90, easing: Easing.linear })),
  }));

  return (
    <Animated.View
      exiting={FadeOutUp.duration(220)}
      style={{
        position: "absolute",
        left: rest.x * unit,
        bottom:
          (CONE_SHOWN + FIRST + NEXT * level - (scoop.flavour.sinks ?? 0) - (FRAME.height - 52)) *
          unit,
        width: FRAME.width * unit,
        height: FRAME.height * unit,
        pointerEvents: "box-none",
      }}
    >
      <Animated.View style={[StyleSheet.absoluteFill, styles.body, body]}>
        <Image alt="" source={scoop.flavour.picture} style={StyleSheet.absoluteFill} />
        <Animated.View style={[StyleSheet.absoluteFill, styles.shade, shade]}>
          <Image alt="" source={require("./pictures/shade.webp")} style={StyleSheet.absoluteFill} />
        </Animated.View>
        {top && (
          <Pressable
            role="button"
            aria-label={`Take off the ${scoop.flavour.name} scoop`}
            onPress={onTakeOff}
            style={styles.press}
          />
        )}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  room: { flex: 1, alignItems: "center" },
  stack: { position: "absolute", bottom: 0, transformOrigin: "50% 100%" },
  body: { pointerEvents: "box-none", transformOrigin: "50% 62%" },
  // A little smaller than the scoops, whose outlines differ.
  shade: { transform: [{ scale: 0.95 }] },
  press: { position: "absolute", left: "14%", right: "14%", top: "8%", height: "54%" },
});
