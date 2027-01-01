import { memo, useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import type { Notes } from "./data";
import { type Board, SEEN } from "./logic";
import { colors, fonts, tight } from "./theme";
import type { Wave } from "./use-games";

const LINE = 1.5;
const GAP = 6;
const ROWS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

type Props = {
  size: number;
  given: Board;
  board: Board;
  notes: Notes;
  /** Pass it to cross out wrong numbers. */
  solution?: Board;
  digit: number | null;
  field: number | null;
  /** Only these fields are light, the rest steps back. */
  lit?: number[];
  wave?: Wave | null;
  onField?: (field: number) => void;
};

/** The board without drawn lines: the page shows between the fields, wider between the boxes. */
export function Grid(props: Props) {
  const { size, given, board, notes, solution, digit, field, lit, wave, onField } = props;
  const cell = (size - 6 * LINE - 2 * GAP) / 9;
  const near = field === null || lit ? [] : (SEEN[field] ?? []);

  return (
    <View role="grid" aria-label="Sudoku" style={{ width: size, height: size }}>
      {ROWS.map((row) => (
        <View role="row" key={row} style={[styles.row, { marginTop: space(row) }]}>
          {ROWS.map((column) => {
            const at = row * 9 + column;
            const here = board[at] ?? 0;
            const marks = notes[at];
            return (
              <View key={column} style={{ marginLeft: space(column) }}>
                <Field
                  at={at}
                  size={cell}
                  digit={here}
                  marks={marks?.length ? marks.join("") : ""}
                  given={given[at] !== 0}
                  wrong={solution !== undefined && here !== 0 && here !== solution[at]}
                  look={
                    digit !== null && here === digit
                      ? "same"
                      : lit && !lit.includes(at)
                        ? "away"
                        : near.includes(at)
                          ? "near"
                          : "plain"
                  }
                  on={field === at}
                  wave={wave?.order[at] === undefined ? 0 : wave.id}
                  order={wave?.order[at] ?? 0}
                  onField={onField}
                />
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const space = (index: number) => (index === 0 ? 0 : index % 3 === 0 ? GAP : LINE);

type FieldProps = {
  at: number;
  size: number;
  digit: number;
  marks: string;
  given: boolean;
  wrong: boolean;
  look: "plain" | "near" | "same" | "away";
  on: boolean;
  wave: number;
  order: number;
  onField?: (field: number) => void;
};

const LOOKS = {
  plain: colors.field,
  near: colors.near,
  same: colors.coral,
  away: "transparent",
};

const Field = memo(function Field(props: FieldProps) {
  const { at, size, digit, marks, given, wrong, look, on, wave, order, onField } = props;
  const still = useReducedMotion();
  const glow = useSharedValue(0);
  useEffect(() => {
    if (wave === 0) return;
    glow.set(
      withDelay(
        order * 45,
        withSequence(
          withTiming(1, { duration: 130 }),
          withTiming(0, { duration: still ? 500 : 420 }),
        ),
      ),
    );
  }, [wave, order, still, glow]);
  const flash = useAnimatedStyle(() => ({ opacity: glow.get() }));
  const hop = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + (still ? 0 : glow.get() * 0.22) }],
  }));

  const place = `Row ${Math.floor(at / 9) + 1}, column ${(at % 9) + 1}`;
  const what = digit
    ? `${digit}${given ? ", printed" : ""}${wrong ? ", not right" : ""}`
    : marks
      ? `notes ${[...marks].join(" ")}`
      : "empty";
  const small = marks.length > 4 ? size * 0.3 : size * 0.38;

  return (
    <Pressable
      role="cell"
      aria-label={`${place}, ${what}${on ? ", chosen" : ""}`}
      disabled={!onField}
      onPress={() => onField?.(at)}
      style={({ pressed }) => [
        styles.field,
        { width: size, height: size, borderRadius: size * 0.14, backgroundColor: LOOKS[look] },
        on && styles.on,
        pressed && { backgroundColor: colors.coral },
      ]}
    >
      <Animated.View style={[styles.flash, { borderRadius: size * 0.14 }, flash]} />
      {digit > 0 && (
        <Animated.View style={hop}>
          <Text
            maxFontSizeMultiplier={1}
            style={[
              given ? styles.given : styles.own,
              { fontSize: size * 0.7, lineHeight: size * 0.94 },
              wrong && styles.wrong,
              look === "same" && { color: colors.ink },
            ]}
          >
            {digit}
          </Text>
        </Animated.View>
      )}
      {digit === 0 && marks !== "" && (
        <View aria-hidden style={styles.marks}>
          {[...marks].map((mark) => (
            <Text
              key={mark}
              maxFontSizeMultiplier={1}
              style={[
                styles.mark,
                { fontSize: small, lineHeight: small * 1.12, width: small * 0.84 },
              ]}
            >
              {mark}
            </Text>
          ))}
        </View>
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: "row" },
  field: { alignItems: "center", justifyContent: "center" },
  on: { borderWidth: 3, borderColor: colors.coral, backgroundColor: colors.field },
  flash: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.coral,
  },
  given: { ...tight, fontFamily: fonts.body, color: colors.ink },
  own: { ...tight, fontFamily: fonts.slim, color: colors.own },
  wrong: { color: colors.wrong, textDecorationLine: "line-through" },
  marks: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center" },
  mark: { ...tight, textAlign: "center", fontFamily: fonts.body, color: colors.own },
});
