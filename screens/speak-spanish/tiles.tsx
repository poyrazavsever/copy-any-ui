import { useEffect, useRef } from "react";
import { type LayoutChangeEvent, Pressable, StyleSheet } from "react-native";
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import type { Tile } from "./data";
import { colors, fonts, tight } from "./theme";

/** In the tray a word is this much smaller than in the sentence. */
export const TRAY = 0.58;
/** A tile's own height before it is scaled: 46 points in the tray. */
export const TILE = 46 / TRAY;

export type Size = { box: number; text: number };
export type Spot = { x: number; y: number };

/** Sets boxes one after another and starts a new row when one doesn't fit. */
export function flow(widths: number[], room: number, gap: number, pitch: number) {
  let x = 0;
  let row = 0;
  const spots = widths.map((width): Spot => {
    if (x > 0 && x + width > room) {
      x = 0;
      row += 1;
    }
    const spot = { x, y: row * pitch };
    x += width + gap;
    return spot;
  });
  return { spots, rows: row + 1 };
}

type Props = {
  tile: Tile;
  size: number;
  placed: boolean;
  /** False once the sentence is right: then it is only text. */
  live: boolean;
  /** False hides it, for the tiles that were not needed. */
  shown: boolean;
  spot: Spot | undefined;
  onSize: (size: Size) => void;
  onPress: () => void;
};

/** A word that flies between tray and sentence: it grows, and loses its tile on the way. */
export function WordTile({ tile, size, placed, live, shown, spot, onSize, onPress }: Props) {
  const still = useReducedMotion();
  const settled = useRef(false);
  const measured = useRef<Partial<Size>>({});
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const up = useSharedValue(placed ? 1 : 0);
  const seen = useSharedValue(0);
  const toX = spot?.x;
  const toY = spot?.y;

  useEffect(() => {
    if (toX === undefined || toY === undefined) return;
    // The first place is simply taken; only later moves are flown.
    const jump = still || !settled.current;
    const ease = { duration: jump ? 0 : 340, easing: Easing.bezier(0.3, 0.9, 0.3, 1) };
    settled.current = true;
    x.set(withTiming(toX, ease));
    y.set(withTiming(toY, ease));
    up.set(withTiming(placed ? 1 : 0, ease));
    seen.set(withTiming(shown ? 1 : 0, { duration: jump ? 0 : 160 }));
  }, [toX, toY, placed, shown, still, x, y, up, seen]);

  const keep = (part: keyof Size) => (event: LayoutChangeEvent) => {
    measured.current[part] = event.nativeEvent.layout.width;
    const { box, text } = measured.current;
    if (box && text) onSize({ box, text });
  };

  const move = useAnimatedStyle(() => ({
    opacity: seen.get(),
    transform: [
      { translateX: x.get() },
      { translateY: y.get() },
      { scale: TRAY + (1 - TRAY) * up.get() },
    ],
  }));
  const plate = useAnimatedStyle(() => ({ opacity: 1 - up.get() }));
  const ink = useAnimatedStyle(() => ({
    color: interpolateColor(up.get(), [0, 0.5], [colors.ink, colors.white]),
  }));

  return (
    <Animated.View
      onLayout={keep("box")}
      pointerEvents={shown && live ? "auto" : "none"}
      aria-hidden={!shown || !live}
      style={[styles.tile, placed && { zIndex: 1 }, move]}
    >
      <Pressable
        role="button"
        disabled={!live || !shown}
        aria-label={placed ? `Take back ${tile.es}` : `${tile.es}, ${tile.en}`}
        onPress={onPress}
        style={styles.press}
      >
        <Animated.View style={[styles.plate, plate]} />
        <Animated.Text
          numberOfLines={1}
          maxFontSizeMultiplier={1}
          onLayout={keep("text")}
          style={[styles.word, { fontSize: size, lineHeight: size * 1.25 }, ink]}
        >
          {tile.es}
        </Animated.Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tile: { position: "absolute", left: 0, top: 0, transformOrigin: "0% 0%" },
  press: {
    height: TILE,
    minWidth: 48 / TRAY,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14 / TRAY,
  },
  plate: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 11 / TRAY,
    backgroundColor: colors.sand,
  },
  word: { ...tight, fontFamily: fonts.heavy, letterSpacing: -0.8 },
});
