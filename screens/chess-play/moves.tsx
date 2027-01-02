import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useEffect, useMemo, useRef } from "react";
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Chessboard } from "./chessboard";
import { PLAYERS } from "./data";
import { type Game, now, say } from "./game";
import { TABS_HEIGHT } from "./parts";
import { Slider } from "./slider";
import { colors, fonts, paper, tight } from "./theme";

const ROW = 46;

type Props = { game: Game; at: number; onStep: (at: number) => void };

/** Read the game back: the move in hand is the headline, the board and the list follow it. */
export function Moves({ game, at, onStep }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const list = useRef<ScrollViewInstance>(null);
  const room = height - insets.top - insets.bottom - TABS_HEIGHT;
  const big = Math.min(width * 0.19, room * 0.1, 80);
  const size = Math.max(Math.min(width - 40, room - big - 236, 480), 176);
  const pieces = useMemo(() => game.start.squares.filter((one) => one !== null), [game.start]);
  const { steps } = game;
  const step = steps[at - 1];
  const rows = Array.from({ length: Math.ceil(steps.length / 2) }, (_, row) => row);
  const row = Math.max(Math.ceil(at / 2) - 1, 0);
  const words = step
    ? `${at % 2 ? PLAYERS.white : PLAYERS.black}: ${say(now(game, at - 1), step.move)}`
    : steps.length
      ? "Before the first move"
      : "Play a move and it is written here";

  // Keeps the move in hand in view, with the one before it above.
  useEffect(() => {
    list.current?.scrollTo({ y: Math.max(row - 1, 0) * ROW, animated: !still });
  }, [row, still]);

  return (
    <View style={[styles.page, { paddingTop: insets.top + (room < 600 ? 2 : 12) }]}>
      <Text
        role="heading"
        maxFontSizeMultiplier={1.1}
        style={[styles.title, { fontSize: big, lineHeight: big * 1.08 }]}
      >
        {step && <Text style={styles.number}>{`${row + 1}${at % 2 ? "." : "…"} `}</Text>}
        {step?.note ?? "Start"}
      </Text>
      <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.words}>
        {words}
      </Text>

      <View role="img" aria-label="The board after this move" style={styles.board}>
        <Chessboard size={size} position={now(game, at)} pieces={pieces} last={step?.move} marks />
      </View>

      <View style={styles.control}>
        <Arrow way={-1} off={at === 0} onPress={() => onStep(at - 1)} />
        <Slider at={at} count={steps.length} text={words} onStep={onStep} />
        <Arrow way={1} off={at === steps.length} onPress={() => onStep(at + 1)} />
      </View>

      <ScrollView ref={list} style={styles.list}>
        {rows.map((line) => (
          <View key={line} style={styles.row}>
            <Text maxFontSizeMultiplier={1.2} style={styles.count}>
              {line + 1}
            </Text>
            {[line * 2 + 1, line * 2 + 2].map((here) => (
              <View key={here} style={styles.half}>
                {steps[here - 1] && (
                  <Pressable
                    role="button"
                    aria-label={`${line + 1}, ${here % 2 ? "White" : "Black"}, ${steps[here - 1].note}`}
                    aria-current={here === at ? "step" : undefined}
                    onPress={() => onStep(here)}
                    style={({ pressed }) => [
                      styles.move,
                      here === at && { backgroundColor: colors.coral },
                      pressed && { opacity: 0.6 },
                    ]}
                  >
                    <Text maxFontSizeMultiplier={1.2} style={styles.note}>
                      {steps[here - 1].note}
                    </Text>
                  </Pressable>
                )}
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function Arrow({ way, off, onPress }: { way: -1 | 1; off: boolean; onPress: () => void }) {
  const Icon = way < 0 ? ChevronLeft : ChevronRight;
  return (
    <Pressable
      role="button"
      aria-label={way < 0 ? "Move before" : "Next move"}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.arrow, (pressed || off) && { opacity: 0.35 }]}
    >
      <Icon size={28} strokeWidth={1.8} color={paper.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  title: {
    ...tight,
    paddingHorizontal: 20,
    fontFamily: fonts.narrow,
    letterSpacing: -0.5,
    color: paper.ink,
  },
  number: { fontFamily: fonts.slim, color: paper.soft },
  words: {
    ...tight,
    paddingHorizontal: 20,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: paper.soft,
  },
  board: { alignSelf: "center", marginTop: 12 },
  control: { flexDirection: "row", alignItems: "center", paddingHorizontal: 8 },
  arrow: { width: 48, height: 52, alignItems: "center", justifyContent: "center" },
  list: { flex: 1, paddingHorizontal: 20 },
  row: { height: ROW, flexDirection: "row", alignItems: "center", gap: 8 },
  count: {
    ...tight,
    width: 36,
    fontFamily: fonts.slim,
    fontSize: 22,
    lineHeight: 28,
    color: paper.soft,
  },
  half: { flex: 1 },
  move: { height: ROW, justifyContent: "center", paddingHorizontal: 12, borderRadius: 4 },
  note: { ...tight, fontFamily: fonts.narrow, fontSize: 22, lineHeight: 28, color: paper.ink },
});
