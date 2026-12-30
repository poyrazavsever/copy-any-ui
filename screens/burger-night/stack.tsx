import { Image, type ImageSource } from "expo-image";
import { useEffect, useRef, useState } from "react";
import { type LayoutChangeEvent, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import type { Build } from "./data";

const LAND = { stiffness: 260, damping: 19, mass: 0.9 };

/** Sizes are parts of the bun's width. `rise` is how much higher the next layer lies. */
type Cut = { picture: ImageSource; width: number; ratio: number; sink: number; rise: number };
const CUTS = {
  heel: {
    picture: require("./pictures/heel.webp"),
    width: 1.12,
    ratio: 435 / 800,
    sink: 0,
    rise: 0.33,
  },
  patty: {
    picture: require("./pictures/patty.webp"),
    width: 1,
    ratio: 360 / 700,
    sink: 0.12,
    rise: 0.27,
  },
  tomato: {
    picture: require("./pictures/tomato.webp"),
    width: 0.96,
    ratio: 327 / 700,
    sink: 0.1,
    rise: 0.17,
  },
  onion: {
    picture: require("./pictures/onion.webp"),
    width: 0.86,
    ratio: 200 / 700,
    sink: 0.06,
    rise: 0.1,
  },
  bun: {
    picture: require("./pictures/bun.webp"),
    width: 1,
    ratio: 346 / 700,
    sink: 0.08,
    rise: 0.42,
  },
} satisfies Record<string, Cut>;

/** The burger as it is chosen now. New layers fall in from above while the ones over them hop. */
export function Stack({ build }: { build: Build }) {
  const still = useReducedMotion();
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const measure = ({ nativeEvent }: LayoutChangeEvent) => {
    const { width, height } = nativeEvent.layout;
    setRoom({ width, height });
  };

  const layers = [
    { key: "heel", cut: CUTS.heel, on: true },
    { key: "patty1", cut: CUTS.patty, on: build.patties > 0 },
    { key: "patty2", cut: CUTS.patty, on: build.patties > 1 },
    { key: "patty3", cut: CUTS.patty, on: build.patties > 2 },
    { key: "tomato", cut: CUTS.tomato, on: build.tomato },
    { key: "onion", cut: CUTS.onion, on: build.onion },
    { key: "bun", cut: CUTS.bun, on: true },
  ];
  let top = 0;
  const placed = layers.map((layer) => {
    const at = top - layer.cut.sink;
    if (layer.on) top += layer.cut.rise;
    return { ...layer, at };
  });

  // The usual burger fills the stage; a taller one makes the whole stack a little smaller.
  const bun = Math.min(room.width * 0.8, room.height / 1.32);
  const fit = bun ? Math.min(1, room.height / (top * bun)) : 1;
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.set(still ? fit : withSpring(fit, { stiffness: 120, damping: 18 }));
  }, [fit, still, scale]);
  const size = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <View aria-hidden onLayout={measure} style={styles.stage}>
      {bun > 0 && (
        <Animated.View style={[styles.floor, size]}>
          {placed.map((layer) => (
            <Layer key={layer.key} cut={layer.cut} on={layer.on} at={layer.at * bun} bun={bun} />
          ))}
        </Animated.View>
      )}
    </View>
  );
}

type LayerProps = { cut: Cut; on: boolean; at: number; bun: number };

function Layer({ cut, on, at, bun }: LayerProps) {
  const still = useReducedMotion();
  const was = useRef({ on, at, bun });
  const height = useSharedValue(at);
  const side = useSharedValue(0);
  const seen = useSharedValue(on ? 1 : 0);

  useEffect(() => {
    const before = was.current;
    was.current = { on, at, bun };
    if (before.on === on && before.at === at) return;
    if (still || before.bun !== bun) {
      height.set(at);
      side.set(0);
      seen.set(on ? 1 : 0);
    } else if (on && !before.on) {
      side.set(0);
      height.set(at + bun * 1.3);
      seen.set(withTiming(1, { duration: 120 }));
      height.set(withDelay(60, withSpring(at, LAND)));
    } else if (!on && before.on) {
      side.set(withTiming(bun * 0.9, { duration: 260, easing: Easing.in(Easing.quad) }));
      seen.set(withDelay(80, withTiming(0, { duration: 180 })));
    } else if (at > before.at) {
      // Hops up to let the new layer in underneath.
      const hop = withTiming(at + bun * 0.3, { duration: 170, easing: Easing.out(Easing.quad) });
      height.set(withSequence(hop, withDelay(110, withSpring(at, LAND))));
    } else {
      height.set(withDelay(150, withSpring(at, LAND)));
    }
  }, [on, at, bun, still, height, side, seen]);

  const place = useAnimatedStyle(() => ({
    opacity: seen.get(),
    transform: [{ translateX: side.get() }, { translateY: -height.get() }],
  }));
  const width = cut.width * bun;
  return (
    <Animated.View style={[styles.layer, { marginLeft: -width / 2 }, place]}>
      <Image
        source={cut.picture}
        alt=""
        contentFit="contain"
        style={{ width, height: width * cut.ratio }}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, minHeight: 210 },
  floor: { ...StyleSheet.absoluteFill, transformOrigin: "50% 100%" },
  layer: { position: "absolute", bottom: 0, left: "50%" },
});
