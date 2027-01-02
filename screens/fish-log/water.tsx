import { useEffect, useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { KINDS, type KindId, kindOf, LAKE } from "./data";
import { sizeOf } from "./fish";
import { Bed, BOAT, Boat, Shore } from "./scene";
import { Swimmer } from "./swimmer";
import { colors, fonts, tight } from "./theme";

type Props = { width: number; height: number; kind: KindId; onKind: (id: KindId) => void };

const STEP = 2;
const MARKS = Array.from({ length: LAKE.metres / STEP }, (_, i) => i * STEP);

/** The lake from the side. Tap a fish: the boat rows over and lets its line down to it. */
export function Water({ width, height, kind, onKind }: Props) {
  const still = useReducedMotion();
  const metre = height / LAKE.metres;
  // Fish keep their proportions to each other; the whole shoal fits the smaller side.
  const scale = Math.min(width / 390, height / 370);

  const places = KINDS.map(({ id, spot }) => {
    const long = spot.wide * scale;
    const { height: tall, mouth } = sizeOf(id, long);
    const left = spot.x * width - long / 2;
    const top = spot.down * metre - tall / 2;
    const mouthX = spot.faces === "left" ? left + 2 : left + long - 2;
    return { id, faces: spot.faces, long, tall, left, top, mouthX, mouthY: top + tall * mouth };
  });
  const aim = places.find((one) => one.id === kind) ?? places[0];
  const toX = aim?.mouthX ?? 0;
  const toY = aim?.mouthY ?? 0;
  const [from, to] = kindOf(kind).depth;

  const boat = useSharedValue(toX);
  const line = useSharedValue(toY);
  const bandTop = useSharedValue(from * metre);
  const bandTall = useSharedValue((to - from) * metre);
  const shown = useRef(kind);

  useEffect(() => {
    const moved = shown.current !== kind;
    shown.current = kind;
    const ease = { duration: 420, easing: Easing.inOut(Easing.cubic) };
    if (still || !moved) {
      boat.set(toX);
      line.set(toY);
      bandTop.set(from * metre);
      bandTall.set((to - from) * metre);
      return;
    }
    // Line in, row, line out.
    boat.set(withDelay(120, withTiming(toX, ease)));
    line.set(
      withSequence(
        withTiming(0, { duration: 180, easing: Easing.in(Easing.quad) }),
        withDelay(320, withTiming(toY, { duration: 480, easing: Easing.out(Easing.cubic) })),
      ),
    );
    bandTop.set(withTiming(from * metre, ease));
    bandTall.set(withTiming((to - from) * metre, ease));
  }, [kind, still, toX, toY, from, to, metre, boat, line, bandTop, bandTall]);

  const boatMove = useAnimatedStyle(() => ({ transform: [{ translateX: boat.get() }] }));
  // The line is drawn as long as the lake is deep and squeezed, so nothing is laid out again.
  const lineMove = useAnimatedStyle(() => ({
    transform: [{ translateX: boat.get() - 1 }, { scaleY: line.get() / height }],
  }));
  const bandMove = useAnimatedStyle(() => ({
    transform: [{ translateY: bandTop.get() }, { scaleY: bandTall.get() / height }],
  }));

  return (
    <View style={{ width, height }}>
      {MARKS.map((mark, i) => (
        <View
          key={mark}
          style={[
            styles.band,
            // One pixel over the next band hides the seam.
            { top: mark * metre, height: STEP * metre + 1, backgroundColor: colors.water[i] },
          ]}
        />
      ))}
      <Shore width={width} />
      <Bed width={width} height={height} />
      <Animated.View aria-hidden style={[styles.line, { height }, lineMove]} />
      <Animated.View aria-hidden style={[styles.boat, boatMove]}>
        <Boat />
      </Animated.View>
      {MARKS.slice(1).map((mark) => (
        <Text
          key={mark}
          maxFontSizeMultiplier={1}
          style={[styles.mark, { top: mark * metre - 18 }]}
        >
          {mark} m
        </Text>
      ))}
      <Animated.View aria-hidden style={[styles.range, { height }, bandMove]} />
      <View role="radiogroup" aria-label="Fish in the lake" style={styles.all}>
        {places.map((place, i) => (
          <Swimmer
            key={place.id}
            {...place}
            name={kindOf(place.id).name}
            slow={2600 + i * 430}
            on={place.id === kind}
            onPress={() => onKind(place.id)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  all: { ...StyleSheet.absoluteFill, pointerEvents: "box-none" },
  band: { position: "absolute", left: 0, right: 0 },
  line: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 2,
    transformOrigin: "top",
    backgroundColor: colors.white,
  },
  boat: { position: "absolute", left: -BOAT.tip, top: -BOAT.above, pointerEvents: "none" },
  mark: {
    ...tight,
    position: "absolute",
    right: 14,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 16,
    color: colors.white,
  },
  range: {
    position: "absolute",
    right: 0,
    top: 0,
    width: 6,
    transformOrigin: "top",
    backgroundColor: colors.reed,
  },
});
