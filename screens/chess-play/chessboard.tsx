import * as Haptics from "expo-haptics";
import { useMemo, useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { useSharedValue, withTiming } from "react-native-reanimated";
import { NAMES, nameOf } from "./game";
import { Ground } from "./ground";
import { Man } from "./man";
import { Promotion } from "./promotion";
import { inCheck, kingOf, legalMoves, type Move, type Piece, type Position } from "./rules";

const LINES = [0, 1, 2, 3, 4, 5, 6, 7];

type Props = {
  size: number;
  position: Position;
  /** All pieces the game began with. Taken ones stay here so they can come back. */
  pieces: Piece[];
  last?: Move;
  turned?: boolean;
  marks?: boolean;
  /** Without it the board is only to look at. */
  onMove?: (move: Move) => void;
};

/** Tap a piece and then a square, or drag it there. Only legal moves are taken. */
export function Chessboard(props: Props) {
  const { size, position, pieces, last, turned = false, marks = false, onMove } = props;
  const cell = size / 8;
  const moves = useMemo(() => (onMove ? legalMoves(position) : []), [position, onMove]);
  const [hand, setHand] = useState({ square: -1, position, id: -1 });
  const [turning, setTurning] = useState<Move | null>(null);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const carry = useMemo(() => ({ x, y }), [x, y]);

  // A picked piece counts only for the board it was picked on.
  const picked = hand.position === position ? hand.square : -1;
  const open = moves.filter((move) => move.from === picked);
  const lastId = position.squares[last?.to ?? -1]?.id;
  const places = new Map(position.squares.map((piece, at) => [piece?.id, { piece, at }]));
  const squareAt = (column: number, row: number) =>
    column < 0 || column > 7 || row < 0 || row > 7
      ? -1
      : turned
        ? 63 - (row * 8 + column)
        : row * 8 + column;

  // The id outlives the pick: a dragged piece is still on its way when its move is made.
  const drop = (square: number) =>
    setHand({ square, position, id: position.squares[square]?.id ?? hand.id });
  const movable = (square: number) => moves.some((move) => move.from === square);
  const go = (from: number, to: number) => {
    const move = moves.find((one) => one.from === from && one.to === to);
    if (!move) return false;
    drop(-1);
    if (Platform.OS !== "web") Haptics.selectionAsync();
    if (move.promote) setTurning(move);
    else onMove?.(move);
    return true;
  };
  const tap = (square: number) => {
    if (picked >= 0 && go(picked, square)) return;
    drop(square !== picked && movable(square) ? square : -1);
  };

  const drag = usePanGesture({
    enabled: moves.length > 0 && !turning,
    minDistance: 6,
    runOnJS: true,
    onActivate: (event) => {
      const from = squareAt(
        Math.floor((event.x - event.translationX) / cell),
        Math.floor((event.y - event.translationY) / cell),
      );
      drop(movable(from) ? from : -1);
    },
    onUpdate: (event) => {
      if (picked < 0) return;
      x.set(event.translationX);
      y.set(event.translationY);
    },
    onDeactivate: (event) => {
      if (picked >= 0) {
        go(picked, squareAt(Math.floor(event.x / cell), Math.floor(event.y / cell)));
      }
    },
    // Let go: what is left of the way runs out while the piece slides home or to its new square.
    onFinalize: () => {
      x.set(withTiming(0, { duration: 200 }));
      y.set(withTiming(0, { duration: 200 }));
    },
  });

  const field = (row: number, column: number) => {
    const square = squareAt(column, row);
    const piece = position.squares[square];
    const target = open.some((move) => move.to === square);
    const words = [
      nameOf(square),
      piece ? `${piece.white ? "white" : "black"} ${NAMES[piece.kind]}` : "empty",
      last?.to === square && "last move",
      picked === square && "picked up",
      target && "you can move here",
    ];
    return (
      <Pressable
        key={square}
        role="cell"
        aria-label={words.filter(Boolean).join(", ")}
        onPress={() => tap(square)}
        style={{ width: cell, height: cell }}
      />
    );
  };

  const board = (
    <View style={{ width: size, height: size }}>
      <Ground
        size={size}
        turned={turned}
        marks={marks && cell >= 36}
        last={last}
        check={inCheck(position) ? kingOf(position.squares, position.white) : -1}
        picked={picked}
        free={unique(open.filter(({ to }) => !position.squares[to]))}
        taking={unique(open.filter(({ to }) => position.squares[to]))}
      />
      <View aria-hidden style={[StyleSheet.absoluteFill, { pointerEvents: "none" }]}>
        {pieces.map((piece) => {
          const place = places.get(piece.id);
          return (
            <Man
              key={piece.id}
              piece={place?.piece ?? piece}
              square={place?.at ?? -1}
              cell={cell}
              turned={turned}
              above={piece.id === hand.id || piece.id === lastId}
              carry={piece.id === hand.id ? carry : undefined}
            />
          );
        })}
      </View>
      {onMove && (
        <View role="grid" aria-label="Chessboard" style={StyleSheet.absoluteFill}>
          {LINES.map((row) => (
            <View role="row" key={row} style={styles.row}>
              {LINES.map((column) => field(row, column))}
            </View>
          ))}
        </View>
      )}
      {turning && (
        <Promotion
          white={position.white}
          cell={cell}
          onPick={(promote) => {
            setTurning(null);
            if (promote) onMove?.({ ...turning, promote });
          }}
        />
      )}
    </View>
  );
  return onMove ? <GestureDetector gesture={drag}>{board}</GestureDetector> : board;
}

/** A promotion is four moves to one square; it needs one mark. */
const unique = (moves: Move[]) => [...new Set(moves.map((move) => move.to))];

const styles = StyleSheet.create({ row: { flexDirection: "row" } });
