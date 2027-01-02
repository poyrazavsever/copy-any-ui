import { ArrowDown, ArrowRight, CalendarDays, ChevronRight, List } from "lucide-react-native";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, TODAY, week } from "./data";
import { Grid } from "./grid";
import { Keys } from "./keys";
import { Button, IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";
import type { usePuzzle } from "./use-puzzle";

type Props = { play: ReturnType<typeof usePuzzle>; onClues: () => void; onWeek: () => void };

/** The grid, the clue you are on, and the keys right under it. */
export function PuzzlePage({ play, onClues, onWeek }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { entry, checked, solved } = play;

  const foot = Math.max(insets.bottom, 4);
  const room = height - insets.top - foot;
  const high = Math.min(60, Math.max(44, room * 0.078));
  const small = room < 620;
  const clueHigh = small ? 60 : 88;
  // What is left between the title, the clue and the keys belongs to the grid.
  const size = Math.min(width - 20, room - 48 - clueHigh - high * 4 - 22, 560);
  const Arrow = entry.way === "across" ? ArrowRight : ArrowDown;
  const verdict = checked === null ? "Check" : checked === 0 ? "All right" : `${checked} wrong`;

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <View style={styles.bar}>
        <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.day}>
          {week[TODAY]?.name}
        </Text>
        <Text maxFontSizeMultiplier={1.1} style={styles.time}>
          {clock(play.seconds)}
        </Text>
        <IconButton icon={List} label="All clues" onPress={onClues} />
        <IconButton icon={CalendarDays} label="Your week" onPress={onWeek} />
      </View>

      <View style={styles.middle}>
        <View style={styles.board}>
          <Grid size={size} play={play} />
          {!solved && (
            // The grid has no squares in its corners, so the two helpers live there.
            <View style={styles.helpers}>
              <Helper word={verdict} loud={play.full && checked === null} onPress={play.check} />
              <Helper word="Show letter" onPress={play.show} />
            </View>
          )}
        </View>
      </View>

      {solved ? (
        <View style={[styles.solved, { paddingBottom: foot + 12, minHeight: high * 4 + foot }]}>
          <Text aria-live="polite" maxFontSizeMultiplier={1.1} style={styles.done}>
            {`Solved in ${clock(play.seconds)}`}
          </Text>
          <Button word="See your week" onPress={onWeek} />
        </View>
      ) : (
        <View style={[styles.hands, { paddingBottom: foot }]}>
          <View style={[styles.clue, { minHeight: clueHigh }]}>
            <Pressable
              role="button"
              aria-label={`${entry.number} ${entry.way}, turn`}
              onPress={() => play.tap(play.spot.cell)}
              style={({ pressed }) => [styles.number, pressed && { opacity: 0.6 }]}
            >
              <Text maxFontSizeMultiplier={1} style={styles.digits}>
                {entry.number}
              </Text>
              <Arrow size={19} strokeWidth={2.2} color={colors.persimmon} />
            </Pressable>
            <Text
              aria-live="polite"
              maxFontSizeMultiplier={small ? 1 : 1.15}
              style={[styles.words, small && { fontSize: 18, lineHeight: 22 }]}
            >
              {`${entry.clue}\u00A0(${entry.cells.length})`}
            </Text>
            <IconButton
              icon={ChevronRight}
              label="Next clue"
              color={colors.square}
              onPress={play.next}
            />
          </View>
          <Keys high={high} onLetter={play.type} onErase={play.erase} />
        </View>
      )}
    </View>
  );
}

function Helper({ word, loud, onPress }: { word: string; loud?: boolean; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-live="polite"
      onPress={onPress}
      style={({ pressed }) => [
        styles.helper,
        loud && { backgroundColor: colors.ink },
        pressed && { backgroundColor: colors.press },
      ]}
    >
      <Text maxFontSizeMultiplier={1} style={[styles.help, loud && { color: colors.square }]}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.persimmon },
  bar: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingLeft: 14,
    paddingRight: 4,
  },
  day: { ...tight, fontFamily: fonts.serif, fontSize: 32, letterSpacing: -0.6, color: colors.ink },
  time: {
    ...tight,
    flex: 1,
    paddingTop: 7,
    paddingLeft: 8,
    fontFamily: fonts.sans,
    fontSize: 17,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  middle: { flex: 1, justifyContent: "center" },
  board: { alignItems: "center" },
  helpers: {
    position: "absolute",
    left: 6,
    right: 6,
    bottom: -4,
    flexDirection: "row",
    justifyContent: "space-between",
    pointerEvents: "box-none",
  },
  helper: {
    minWidth: 64,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    borderRadius: 2,
  },
  help: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.ink },
  hands: { backgroundColor: colors.ink },
  clue: { flexDirection: "row", alignItems: "center", paddingLeft: 6, paddingRight: 2 },
  number: {
    minWidth: 56,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  digits: { ...tight, fontFamily: fonts.strong, fontSize: 22, color: colors.square },
  words: {
    ...tight,
    flex: 1,
    paddingLeft: 4,
    fontFamily: fonts.serif,
    fontSize: 23,
    lineHeight: 28,
    color: colors.square,
  },
  solved: {
    justifyContent: "space-between",
    gap: 20,
    paddingTop: 28,
    paddingHorizontal: 16,
    backgroundColor: colors.ink,
  },
  done: {
    ...tight,
    fontFamily: fonts.serif,
    fontSize: 46,
    lineHeight: 52,
    letterSpacing: -1,
    color: colors.square,
  },
});
