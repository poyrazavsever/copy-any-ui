import { Image } from "expo-image";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
  ZoomOut,
} from "react-native-reanimated";
import { fit, type Pastry } from "./pastries";
import { colors, fonts, tight } from "./theme";

export type Placed = { key: number; pastry: Pastry };
/** Where a pastry starts its flight: the middle of the big one, seen from the box, and its width. */
export type Start = { x: number; y: number; width: number };

const FLIGHT = 620;
const WALL = 10;
const GAP = 4;
/** Nobody packs a box dead straight. */
const TURNS = [-12, 8, -6, 10, -9, 14];

type Props = {
  places: (Placed | null)[];
  start: Start;
  width: number;
  height: number;
  shut: boolean;
  /** The words on the lid, and what a tap on it does. Without onOpen the lid stays shut. */
  lid: string;
  onOpen?: () => void;
  onTake: (index: number) => void;
};

/** Three by two, seen from above. The lid hinges on the far edge. */
export function PastryTray(props: Props) {
  const { places, start, width, height, shut, lid, onOpen, onTake } = props;
  const still = useReducedMotion();
  const fold = useSharedValue(0);
  const cell = { width: (width - WALL * 2 - GAP * 2) / 3, height: (height - WALL * 2 - GAP) / 2 };
  const newest = Math.max(...places.map((placed) => placed?.key ?? 0));

  useEffect(() => {
    const to = shut ? 1 : 0;
    const move = withTiming(to, { duration: 420, easing: Easing.inOut(Easing.cubic) });
    // The lid waits for the sixth one to land.
    fold.set(still ? to : shut ? withDelay(FLIGHT + 60, move) : move);
  }, [shut, still, fold]);

  const lidStyle = useAnimatedStyle(() => ({
    opacity: fold.get() > 0.01 ? 1 : 0,
    transform: [{ perspective: 900 }, { rotateX: `${(1 - fold.get()) * 90}deg` }],
  }));

  return (
    <View style={[styles.box, { width, height }]}>
      {places.map((placed, index) => {
        const left = WALL + (index % 3) * (cell.width + GAP);
        const top = WALL + Math.floor(index / 3) * (cell.height + GAP);
        return (
          <View
            // biome-ignore lint/suspicious/noArrayIndexKey: the six places never move
            key={index}
            style={[styles.place, cell, { left, top, zIndex: placed?.key === newest ? 1 : 0 }]}
          >
            {placed && (
              <Pressable
                role="button"
                aria-label={`Take out ${placed.pastry.name}`}
                aria-hidden={shut}
                disabled={shut}
                onPress={() => onTake(index)}
                style={styles.fill}
              >
                <Flying
                  key={placed.key}
                  pastry={placed.pastry}
                  turn={TURNS[index] ?? 0}
                  size={fit(placed.pastry.ratio, cell.width * 0.92, cell.height * 0.94)}
                  dx={start.x - left - cell.width / 2}
                  dy={start.y - top - cell.height / 2}
                  from={start.width}
                />
              </Pressable>
            )}
          </View>
        );
      })}

      <Animated.View
        aria-hidden={!shut}
        pointerEvents={shut ? "auto" : "none"}
        style={[styles.lid, lidStyle]}
      >
        <Pressable
          role={shut && onOpen ? "button" : undefined}
          aria-label={shut && onOpen ? `${lid}. Open the box` : undefined}
          disabled={!onOpen || !shut}
          onPress={onOpen}
          style={styles.fill}
        >
          <Text maxFontSizeMultiplier={1.2} style={styles.lidTitle}>
            {lid}
          </Text>
          {onOpen && (
            <Text maxFontSizeMultiplier={1.2} style={styles.lidNote}>
              Tap to swap one
            </Text>
          )}
        </Pressable>
      </Animated.View>
    </View>
  );
}

type FlyingProps = {
  pastry: Pastry;
  size: number;
  turn: number;
  dx: number;
  dy: number;
  from: number;
};

/** Lives in its place from the start; the flight is only a transform that runs out. */
function Flying({ pastry, size, turn, dx, dy, from }: FlyingProps) {
  const still = useReducedMotion();
  const way = useSharedValue(still ? 1 : 0);

  useEffect(() => {
    way.set(withTiming(1, { duration: still ? 0 : FLIGHT, easing: Easing.bezier(0.4, 0, 0.5, 1) }));
  }, [still, way]);

  const style = useAnimatedStyle(() => {
    const t = way.get();
    const left = 1 - t;
    return {
      transform: [
        { translateX: dx * left },
        // Up first, then down into the box.
        { translateY: dy * left - 4 * t * left * 130 },
        { rotate: `${turn * t}deg` },
        { scale: 1 + (from / size - 1) * left },
      ],
    };
  });

  return (
    <Animated.View exiting={ZoomOut.duration(160)}>
      <Animated.View style={style}>
        <Image
          alt=""
          source={pastry.picture}
          // Keep the full picture in memory: it starts its flight several times larger.
          allowDownscaling={false}
          style={{ width: size, height: size / pastry.ratio }}
        />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.box, borderRadius: 12 },
  place: { position: "absolute", backgroundColor: colors.floor, borderRadius: 5 },
  fill: { flex: 1, alignItems: "center", justifyContent: "center" },
  lid: {
    ...StyleSheet.absoluteFill,
    zIndex: 2,
    backgroundColor: colors.box,
    borderRadius: 12,
    borderBottomWidth: 6,
    borderBottomColor: colors.floor,
    transformOrigin: "50% 0%",
  },
  lidTitle: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.8,
    color: colors.onBox,
  },
  lidNote: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.onBox },
});
