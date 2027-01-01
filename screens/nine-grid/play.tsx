import { CalendarDays, Lightbulb, Pencil } from "lucide-react-native";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, dayName, isSolved, LEVELS, puzzleOf } from "./data";
import { Grid } from "./grid";
import { Pad } from "./pad";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";
import type { useGames } from "./use-games";

type Props = {
  play: ReturnType<typeof useGames>;
  timed: boolean;
  checked: boolean;
  onCheck: () => void;
  onHint: () => void;
  onDays: () => void;
};

/** The board above, the numbers where the thumb is. */
export function Play({ play, timed, checked, onCheck, onHint, onDays }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { game, pick } = play;
  const { given, solution } = puzzleOf(pick);
  const solved = isSolved(game, pick);
  const full = game.board.every(Boolean);
  const size = Math.min(width - 16, (height - insets.top - insets.bottom) * 0.52, 560);
  const high = Math.min(94, Math.max(46, (height - insets.top - insets.bottom - size - 168) / 2));
  const level = LEVELS.find((one) => one.id === pick.level)?.name;

  return (
    <View
      style={[
        styles.page,
        { paddingTop: insets.top + 4, paddingBottom: Math.max(insets.bottom, 12) },
      ]}
    >
      <View style={styles.bar}>
        <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.day}>
          {dayName(pick.day)}
        </Text>
        <Text maxFontSizeMultiplier={1.1} style={styles.level}>
          {timed ? `${level}, ${clock(game.seconds)}` : level}
        </Text>
        <Pressable
          role="button"
          aria-label="All days"
          onPress={onDays}
          style={({ pressed }) => [styles.days, pressed && { opacity: 0.5 }]}
        >
          <CalendarDays size={24} strokeWidth={1.7} color={colors.ink} />
        </Pressable>
      </View>
      <View style={styles.board}>
        <Grid
          size={size}
          given={given}
          board={game.board}
          notes={game.notes}
          solution={checked ? solution : undefined}
          digit={solved ? null : play.digit}
          field={solved ? null : play.field}
          wave={play.wave}
          onField={solved ? undefined : play.tapField}
        />
      </View>
      {solved ? (
        <View style={styles.solved}>
          <Text aria-live="polite" maxFontSizeMultiplier={1.1} style={styles.done}>
            {timed ? `Solved in ${clock(game.seconds)}` : "Solved"}
          </Text>
          <View style={styles.tools}>
            <Button word="Pick another one" onPress={onDays} />
          </View>
        </View>
      ) : (
        <View style={styles.hands}>
          <Pad
            board={game.board}
            digit={play.digit}
            high={high}
            canUndo={game.past.length > 0}
            onDigit={play.tapDigit}
            onUndo={play.undo}
          />
          <View style={styles.tools}>
            <Pressable
              role="switch"
              aria-checked={play.pencil}
              onPress={() => play.setPencil(!play.pencil)}
              style={[styles.pencil, play.pencil && { backgroundColor: colors.field }]}
            >
              <Pencil size={19} strokeWidth={1.8} color={colors.ink} />
              <Text maxFontSizeMultiplier={1.2} style={styles.word}>
                {play.pencil ? "Notes on" : "Notes"}
              </Text>
            </Pressable>
            {full && !checked ? (
              <Button word="Something is wrong" onPress={onCheck} />
            ) : (
              <Button
                word="Help me"
                icon={<Lightbulb size={19} strokeWidth={1.8} color={colors.field} />}
                onPress={onHint}
              />
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  bar: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: 14,
    paddingRight: 8,
  },
  day: { ...tight, fontFamily: fonts.slim, fontSize: 30, letterSpacing: -0.6, color: colors.ink },
  level: {
    ...tight,
    flex: 1,
    paddingTop: 7,
    fontFamily: fonts.body,
    fontSize: 17,
    color: colors.soft,
  },
  days: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  board: { alignItems: "center", paddingTop: 6 },
  hands: { flex: 1, justifyContent: "space-between", paddingHorizontal: 12, paddingTop: 10 },
  tools: { flexDirection: "row", gap: 10 },
  pencil: {
    minHeight: 54,
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.ink,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.ink },
  solved: { flex: 1, justifyContent: "space-between", paddingHorizontal: 12, paddingTop: 22 },
  done: {
    ...tight,
    fontFamily: fonts.slim,
    fontSize: 52,
    lineHeight: 58,
    letterSpacing: -1.5,
    color: colors.ink,
  },
});
