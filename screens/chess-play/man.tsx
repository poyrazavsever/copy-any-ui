import { memo, useEffect, useRef } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { Figure } from "./piece";
import { columnOf, type Piece, rowOf } from "./rules";

const SLIDE = { duration: 260, easing: Easing.out(Easing.cubic) };

/** How far the finger has carried a piece, in points. */
export type Carry = { x: SharedValue<number>; y: SharedValue<number> };

type Props = {
  piece: Piece;
  /** Where it stands, or -1 once it is taken. */
  square: number;
  cell: number;
  turned: boolean;
  /** Draws it over the others: it is in the hand, or has just moved. */
  above: boolean;
  carry?: Carry;
};

/** A piece that slides to its square. A new square on the way just changes where it is heading. */
export const Man = memo(function Man({ piece, square, cell, turned, above, carry }: Props) {
  const still = useReducedMotion();
  const column = turned ? 7 - columnOf(square) : columnOf(square);
  const row = turned ? 7 - rowOf(square) : rowOf(square);
  const x = useSharedValue(square < 0 ? 0 : column);
  const y = useSharedValue(square < 0 ? 0 : row);
  const there = useSharedValue(square < 0 ? 0 : 1);
  const stood = useRef(square >= 0);

  useEffect(() => {
    if (square < 0) {
      // It waits for the other piece to arrive before it goes.
      there.set(still ? 0 : withDelay(120, withTiming(0, { duration: 120 })));
    } else {
      // Back on the board after being taken: it appears where it stood.
      const jump = still || !stood.current;
      x.set(jump ? column : withTiming(column, SLIDE));
      y.set(jump ? row : withTiming(row, SLIDE));
      there.set(still ? 1 : withTiming(1, { duration: 120 }));
    }
    stood.current = square >= 0;
  }, [square, column, row, still, x, y, there]);

  const place = useAnimatedStyle(() => ({
    opacity: there.get(),
    transform: [
      { translateX: x.get() * cell + (carry ? carry.x.get() : 0) },
      { translateY: y.get() * cell + (carry ? carry.y.get() : 0) },
    ],
  }));

  return (
    <Animated.View style={[styles.man, { zIndex: above ? 2 : 1 }, place]}>
      <Figure kind={piece.kind} white={piece.white} size={cell} />
    </Animated.View>
  );
});

const styles = StyleSheet.create({ man: { position: "absolute", top: 0, left: 0 } });
