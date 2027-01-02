import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { story } from "./calls";
import { NAMES } from "./data";
import { Rally } from "./rally";
import { Run } from "./run";
import { play, type Side, totals } from "./score";
import { colors, fonts, tight } from "./theme";

type Props = {
  day: string;
  points: Side[];
  first: Side;
  /** Given for an old match, opened from the season. */
  onBack?: () => void;
};

const SIDES = ["a", "b"] as const;

/** One match: the board, the run of games as a line, and any game point by point. */
export function MatchPage({ day, points, first, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const score = play(points, first);
  const { games, sets } = score;
  const [picked, setPicked] = useState(games.length - 1);
  const game = games[picked];
  const sum = totals(score);
  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={[styles.inside, { paddingTop: insets.top + 8 }]}
    >
      <View style={styles.top}>
        {onBack && (
          <Pressable
            role="button"
            aria-label="Back to the season"
            onPress={onBack}
            style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
          >
            <ArrowLeft size={26} strokeWidth={2.4} color={colors.ink} />
          </Pressable>
        )}
        <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.day}>
          {day}
        </Text>
      </View>

      <View style={styles.board}>
        {SIDES.map((side) => (
          <View key={side} style={styles.row}>
            <Text maxFontSizeMultiplier={1.15} numberOfLines={1} style={styles.name}>
              {NAMES[side]}
            </Text>
            {sets.map((set, index) => {
              const ahead = set[side] > set[side === "a" ? "b" : "a"];
              return (
                <Text
                  // biome-ignore lint/suspicious/noArrayIndexKey: sets never change places
                  key={index}
                  maxFontSizeMultiplier={1.15}
                  style={[styles.games, ahead && styles.ahead]}
                >
                  {set[side]}
                </Text>
              );
            })}
          </View>
        ))}
      </View>

      {game ? (
        <>
          <Run games={games} picked={picked} onPick={setPicked} />
          <View style={styles.picked}>
            <Step way={-1} picked={picked} count={games.length} onPick={setPicked} />
            <View aria-live="polite" style={styles.story}>
              <Text maxFontSizeMultiplier={1.25} style={styles.what}>
                {story(game)}
              </Text>
              <Text maxFontSizeMultiplier={1.25} style={styles.when}>
                Set {game.set + 1}, {game.after.a}–{game.after.b}
              </Text>
            </View>
            <Step way={1} picked={picked} count={games.length} onPick={setPicked} />
          </View>
          <Rally game={game} />
        </>
      ) : (
        <Text style={styles.empty}>The line starts after the first game.</Text>
      )}

      <View style={styles.sums}>
        {(
          [
            ["points", "Points won"],
            ["games", "Games won"],
            ["breaks", "Breaks of serve"],
          ] as const
        ).map(([key, name]) => (
          <View key={key} style={styles.sum}>
            <Text maxFontSizeMultiplier={1.25} style={styles.number}>
              {sum.a[key]}
            </Text>
            <Text maxFontSizeMultiplier={1.25} style={styles.label}>
              {name}
            </Text>
            <Text maxFontSizeMultiplier={1.25} style={[styles.number, styles.right]}>
              {sum.b[key]}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

type StepProps = { way: 1 | -1; picked: number; count: number; onPick: (index: number) => void };

function Step({ way, picked, count, onPick }: StepProps) {
  const off = way < 0 ? picked === 0 : picked === count - 1;
  const Arrow = way < 0 ? ChevronLeft : ChevronRight;
  return (
    <Pressable
      role="button"
      aria-label={way < 0 ? "Game before" : "Next game"}
      disabled={off}
      aria-disabled={off}
      onPress={() => onPick(picked + way)}
      style={({ pressed }) => [styles.step, (off || pressed) && { opacity: 0.3 }]}
    >
      <Arrow size={28} strokeWidth={2.4} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  inside: { flexGrow: 1, paddingBottom: 20 },
  top: { flexDirection: "row", alignItems: "center", minHeight: 44, paddingHorizontal: 24 },
  back: { width: 44, height: 44, marginLeft: -9, justifyContent: "center", alignItems: "center" },
  day: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.muted },
  board: { paddingHorizontal: 24, paddingBottom: 18 },
  row: { flexDirection: "row", alignItems: "center" },
  name: {
    ...tight,
    flex: 1,
    fontFamily: fonts.heavy,
    fontSize: 32,
    lineHeight: 50,
    letterSpacing: -0.6,
    color: colors.ink,
  },
  games: {
    ...tight,
    width: 44,
    fontFamily: fonts.body,
    fontSize: 40,
    lineHeight: 50,
    textAlign: "right",
    color: colors.muted,
  },
  ahead: { fontFamily: fonts.heavy, color: colors.ink },
  picked: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingTop: 14 },
  story: { flex: 1, alignItems: "center" },
  what: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 18,
    lineHeight: 24,
    textAlign: "center",
    color: colors.ink,
  },
  when: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  step: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  empty: { ...tight, padding: 24, fontFamily: fonts.body, fontSize: 17, color: colors.muted },
  sums: { marginTop: 18, paddingHorizontal: 24 },
  sum: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 46,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  number: {
    ...tight,
    width: 64,
    fontFamily: fonts.heavy,
    fontSize: 21,
    lineHeight: 28,
    color: colors.ink,
  },
  right: { textAlign: "right" },
  label: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    textAlign: "center",
    color: colors.muted,
  },
});
