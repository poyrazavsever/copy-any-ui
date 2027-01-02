import { memo, useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { answer, entryAt, numbers, SIDE } from "./data";
import { colors, fonts, tight } from "./theme";
import type { usePuzzle } from "./use-puzzle";

const GAP = 3;
const LINE = Array.from({ length: SIDE }, (_, index) => index);

type Props = { size: number; play: ReturnType<typeof usePuzzle> };

/** Only the squares are drawn: where a newspaper prints black, the ground shows. */
export function Grid({ size, play }: Props) {
  const { letters, spot, entry, wrong, shown, solved } = play;
  const cell = (size - GAP * (SIDE - 1)) / SIDE;

  return (
    <View role="grid" aria-label="Crossword" style={{ width: size, gap: GAP }}>
      {LINE.map((row) => (
        <View role="row" key={row} style={styles.row}>
          {LINE.map((column) => {
            const at = row * SIDE + column;
            if (!answer[at]) return null;
            const away = Math.abs(entry.cells.indexOf(at) - entry.cells.indexOf(spot.cell));
            return (
              <View key={at} style={{ position: "absolute", left: column * (cell + GAP) }}>
                <Square
                  at={at}
                  size={cell}
                  letter={letters[at] ?? ""}
                  lit={solved || entry.cells.includes(at)}
                  here={!solved && at === spot.cell}
                  wrong={wrong.includes(at)}
                  shown={shown.includes(at)}
                  solved={solved}
                  wait={solved ? (row + column) * 55 : away * 28}
                  onPress={play.tap}
                />
              </View>
            );
          })}
          <View style={{ height: cell }} />
        </View>
      ))}
    </View>
  );
}

type SquareProps = {
  at: number;
  size: number;
  letter: string;
  lit: boolean;
  here: boolean;
  wrong: boolean;
  shown: boolean;
  solved: boolean;
  /** How long it waits before it turns dark, so the dark runs along the word. */
  wait: number;
  onPress: (at: number) => void;
};

const Square = memo(function Square(props: SquareProps) {
  const { at, size, letter, lit, here, wrong, shown, solved, wait, onPress } = props;
  const still = useReducedMotion();
  const dark = useSharedValue(lit ? 1 : 0);
  const hop = useSharedValue(0);

  // `wait` changes with every step inside a word, but only a turn of `lit` may start the run.
  // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  useEffect(() => {
    const to = lit ? 1 : 0;
    if (still) dark.set(to);
    else dark.set(withDelay(lit ? wait : 0, withTiming(to, { duration: 130 })));
  }, [lit, still, dark]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  useEffect(() => {
    if (!solved || still) return;
    hop.set(
      withDelay(
        wait,
        withSequence(withTiming(1, { duration: 150 }), withTiming(0, { duration: 260 })),
      ),
    );
  }, [solved, still, hop]);

  const ground = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(dark.get(), [0, 1], [colors.square, colors.ink]),
    transform: [{ translateY: hop.get() * size * -0.22 }],
  }));
  const print = useAnimatedStyle(() => ({
    color: interpolateColor(dark.get(), [0, 1], [colors.ink, colors.square]),
  }));

  const dot = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(dark.get(), [0, 1], [colors.persimmon, colors.here]),
  }));

  const tone = here ? { color: wrong ? colors.wrong : colors.ink } : print;
  const place = [entryAt(at, "across"), entryAt(at, "down")]
    .flatMap((entry) => (entry ? [`${entry.number} ${entry.way}`] : []))
    .join(" and ");
  const state = `${wrong ? ", not right" : ""}${shown ? ", shown" : ""}${here ? ", you are here" : ""}`;

  return (
    <Pressable
      role="cell"
      aria-label={`${letter || "empty"}, ${place}${state}`}
      disabled={solved}
      onPress={() => onPress(at)}
    >
      <Animated.View style={[styles.square, { width: size, height: size }, ground]}>
        {here && <View style={styles.here} />}
        <View aria-hidden style={styles.corner}>
          <Animated.Text
            maxFontSizeMultiplier={1}
            style={[styles.number, { fontSize: size * 0.24, lineHeight: size * 0.28 }, tone]}
          >
            {numbers[at] ?? ""}
          </Animated.Text>
        </View>
        <Animated.Text
          maxFontSizeMultiplier={1}
          style={[
            styles.letter,
            { fontSize: size * 0.56, lineHeight: size * 0.7, marginTop: size * 0.16 },
            tone,
          ]}
        >
          {letter}
        </Animated.Text>
        {wrong && <View style={[styles.strike, { width: size * 1.1 }]} />}
        {shown && <Animated.View style={[styles.shown, dot]} />}
      </Animated.View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: "row" },
  square: { alignItems: "center", justifyContent: "center", borderRadius: 2, overflow: "hidden" },
  here: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.here,
  },
  corner: { position: "absolute", left: 4, top: 3 },
  number: { ...tight, fontFamily: fonts.sans },
  letter: { ...tight, fontFamily: fonts.strong },
  strike: {
    position: "absolute",
    height: 3,
    backgroundColor: colors.wrong,
    transform: [{ rotate: "-45deg" }],
  },
  /** A letter you asked for keeps a small mark. */
  shown: { position: "absolute", right: 5, top: 5, width: 6, height: 6, borderRadius: 3 },
});
