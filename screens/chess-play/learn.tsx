import { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Chessboard } from "./chessboard";
import type { PUZZLES } from "./data";
import { add, findMate, type Game, now, say, wayOut } from "./game";
import { Button, TABS_HEIGHT } from "./parts";
import { legalMoves, type Move } from "./rules";
import { fonts, leaf, tight } from "./theme";

type Props = { puzzle: (typeof PUZZLES)[number]; onNext: () => void };

/** One small mate. Every move is checked against all of Black's answers, so a second way counts too. */
export function Learn({ puzzle, onNext }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [game, setGame] = useState<Game>({ start: puzzle.board, steps: [] });
  const [help, setHelp] = useState(false);
  /** What went wrong with the last move, in words. */
  const [slip, setSlip] = useState("");
  const room = height - insets.top - insets.bottom - TABS_HEIGHT;
  const size = Math.min(width, 560, Math.max(room - 190, 280));
  const big = Math.min(width * 0.165, room * 0.09, 76);
  const pieces = useMemo(() => puzzle.board.squares.filter((one) => one !== null), [puzzle.board]);
  const position = now(game);
  const left = puzzle.moves - Math.ceil(game.steps.length / 2);
  const solved = !slip && !position.white && legalMoves(position).length === 0;
  const answering = !slip && !position.white && !solved;

  // Black thinks for a moment, so you see your own move arrive first.
  useEffect(() => {
    if (!answering) return;
    const timer = setTimeout(() => setGame(add(game, legalMoves(now(game))[0])), 550);
    return () => clearTimeout(timer);
  }, [answering, game]);

  const move = (one: Move) => {
    const next = add(game, one);
    const way = wayOut(now(next), left);
    setGame(next);
    if (way === "draw") setSlip("Black has no move and no check: stalemate.");
    else if (way) setSlip(`Black answers ${say(now(next), way)} and gets away.`);
  };
  const putBack = () => {
    setGame({ ...game, steps: game.steps.slice(0, -1) });
    setSlip("");
  };
  const show = () => {
    const best = findMate(position, left);
    if (best) move(best);
  };

  const title = solved
    ? "That is mate"
    : slip
      ? "Not yet"
      : left === 2
        ? "Mate in two"
        : "Mate in one";
  const words = solved
    ? "The king is in check and has nowhere to go."
    : slip ||
      (help && game.steps.length === 0
        ? puzzle.hint
        : game.steps.length
          ? "Good. Now finish it."
          : "White moves. Black will try everything.");

  return (
    <ScrollView contentContainerStyle={[styles.page, { paddingTop: insets.top }]}>
      <View style={styles.board}>
        <Chessboard
          size={size}
          position={position}
          pieces={pieces}
          last={game.steps.at(-1)?.move}
          marks
          onMove={solved || slip || answering ? undefined : move}
        />
      </View>
      <View style={styles.below}>
        <View>
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1.1}
            style={[styles.title, { fontSize: big, lineHeight: big * 1.06 }]}
          >
            {title}
          </Text>
          <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.words}>
            {words}
          </Text>
        </View>
        {solved ? (
          <Button word="Next puzzle" look={leaf} onPress={onNext} />
        ) : slip ? (
          <Button word="Put it back" look={leaf} onPress={putBack} />
        ) : help || game.steps.length > 0 ? (
          <Button word="Show me the move" quiet look={leaf} off={answering} onPress={show} />
        ) : (
          <Button word="Give me a hint" look={leaf} onPress={() => setHelp(true)} />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1 },
  board: { alignItems: "center" },
  below: {
    flexGrow: 1,
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
  },
  title: { ...tight, fontFamily: fonts.slim, letterSpacing: -0.5, color: leaf.ink },
  words: {
    ...tight,
    minHeight: 48,
    marginTop: 4,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: leaf.soft,
  },
});
