import { memo, useRef } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { type Hand, HIGHEST, isBlack, LOWEST, nameOf } from "./data";
import { colors, fonts, tight } from "./theme";

const ALL = Array.from({ length: HIGHEST - LOWEST + 1 }, (_, index) => LOWEST + index);
const WHITE = ALL.filter((key) => !isBlack(key));
export const WHITES = WHITE.length;

/** Left edge and width of a key, for the keyboard and for the bars that fall on it. */
export function keyPlace(key: number, wide: number) {
  const before = WHITE.filter((white) => white < key).length;
  if (!isBlack(key)) return { left: before * wide, width: wide };
  // Black keys are not centred: in each group the outer ones lean away from the middle.
  const lean = { 1: -0.06, 3: 0.06, 6: -0.08, 8: 0, 10: 0.08 }[key % 12] ?? 0;
  const width = wide * 0.58;
  return { left: (before + lean) * wide - width / 2, width };
}

type Props = {
  wide: number;
  high: number;
  /** Keys of the next step, with the hand that plays them. */
  next: Map<number, Hand>;
  /** Keys that are down now, and if they were right. */
  down: Record<number, boolean>;
  onDown: (key: number) => void;
  onUp: (key: number) => void;
};

/** Two octaves. The keys to play have the colour of their hand. */
export function Keyboard({ wide, high, next, down, onDown, onUp }: Props) {
  return (
    <View style={{ width: wide * WHITES, height: high }}>
      {[...WHITE, ...ALL.filter(isBlack)].map((key) => (
        <Key
          key={key}
          note={key}
          wide={wide}
          high={high}
          hand={next.get(key)}
          down={down[key]}
          onDown={onDown}
          onUp={onUp}
        />
      ))}
    </View>
  );
}

type KeyProps = {
  note: number;
  wide: number;
  high: number;
  hand?: Hand;
  down?: boolean;
  onDown: (key: number) => void;
  onUp: (key: number) => void;
};

const Key = memo(function Key({ note, wide, high, hand, down, onDown, onUp }: KeyProps) {
  const touched = useRef(false);
  const black = isBlack(note);
  const { left, width } = keyPlace(note, wide);
  const color =
    down === false ? colors.slip : hand ? colors[hand] : black ? colors.ink : colors.ivory;
  const pushed = down !== undefined;

  return (
    <Pressable
      role="button"
      aria-label={`${nameOf(note)}${Math.floor(note / 12) - 1}${hand ? `, ${hand} hand plays it` : ""}`}
      // Presses take turns, touches do not: only so two keys can go down together.
      onTouchStart={() => {
        touched.current = true;
        onDown(note);
      }}
      onTouchEnd={() => onUp(note)}
      onTouchCancel={() => {
        touched.current = false;
        onUp(note);
      }}
      // A mouse or a screen reader comes without a touch.
      onPress={() => {
        if (!touched.current) {
          onDown(note);
          setTimeout(() => onUp(note), 140);
        }
        touched.current = false;
      }}
      style={[styles.touch, { left, width, height: black ? high * 0.6 : high }]}
    >
      <View
        style={[
          black ? styles.black : styles.white,
          { backgroundColor: color },
          // A key that is down shows less of its front edge.
          { borderBottomWidth: pushed ? 2 : black ? 9 : 8 },
          !black && { borderColor: hand || down === false ? colors.shade : colors.edge },
        ]}
      >
        {!black && (hand || note % 12 === 0) && (
          <Text maxFontSizeMultiplier={1} style={[styles.name, hand && { fontFamily: fonts.big }]}>
            {nameOf(note)}
          </Text>
        )}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  touch: { position: "absolute", top: 0 },
  white: {
    flex: 1,
    marginRight: 2,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 10,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
  },
  black: {
    flex: 1,
    borderColor: colors.deep,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
  },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 21, color: colors.ink },
});
