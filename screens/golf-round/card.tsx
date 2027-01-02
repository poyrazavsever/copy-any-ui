import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PLAYERS, type Scores } from "./data";
import { HOLES } from "./holes";
import { Pad } from "./pad";
import { Button, Tabs } from "./parts";
import { leading, nextEmpty, signed, sumOf } from "./score";
import { colors, fonts, tight } from "./theme";

const PAR = HOLES.reduce((sum, hole) => sum + hole.par, 0);

type Props = {
  scores: Scores;
  onWrite: (player: string, hole: number, strokes?: number) => void;
  onHole: (hole: number) => void;
  onPage: (page: "hole" | "card" | "round") => void;
};

/** Nine holes, every player. Pick a box, tap the strokes, and the next empty box is ready. */
export function CardPage({ scores, onWrite, onHole, onPage }: Props) {
  const insets = useSafeAreaInsets();
  const size = Math.min(useWindowDimensions().width * 0.115, 48);
  const [box, setBox] = useState(() => nextEmpty(scores));
  const player = PLAYERS.find((one) => one.id === box?.player);
  const own = box && scores[box.player]?.[box.hole - 1];

  const write = (strokes: number) => {
    if (!box) return;
    // The same number again takes it off the card.
    const next = strokes === own ? undefined : strokes;
    onWrite(box.player, box.hole, next);
    if (next === undefined) return;
    const row = [...(scores[box.player] ?? [])];
    row[box.hole - 1] = next;
    setBox(nextEmpty({ ...scores, [box.player]: row }));
  };

  return (
    <View style={styles.screen}>
      <Tabs page="card" onPage={onPage} />
      <ScrollView contentContainerStyle={styles.page}>
        <Text
          role="heading"
          aria-live="polite"
          adjustsFontSizeToFit
          numberOfLines={2}
          maxFontSizeMultiplier={1.1}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.05 }]}
        >
          {leading(scores)}
        </Text>
        <View style={styles.row}>
          <Text style={[styles.label, styles.hole]}>Hole</Text>
          <Text style={[styles.label, styles.par]}>Par</Text>
          {PLAYERS.map((one) => (
            <Text key={one.id} numberOfLines={1} style={[styles.label, styles.person]}>
              {one.name}
            </Text>
          ))}
        </View>
        {HOLES.map((hole) => (
          <View key={hole.number} style={[styles.row, styles.ruled]}>
            <Pressable
              role="button"
              aria-label={`Show hole ${hole.number}`}
              onPress={() => onHole(hole.number)}
              style={({ pressed }) => [styles.hole, styles.tall, pressed && { opacity: 0.5 }]}
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.number}>
                {hole.number}
              </Text>
            </Pressable>
            <Text maxFontSizeMultiplier={1.2} style={[styles.parNumber, styles.par]}>
              {hole.par}
            </Text>
            {PLAYERS.map((one) => (
              <Box
                key={one.id}
                name={`${one.name}, hole ${hole.number}`}
                strokes={scores[one.id]?.[hole.number - 1]}
                par={hole.par}
                on={box?.hole === hole.number && box.player === one.id}
                onPress={() => setBox({ hole: hole.number, player: one.id })}
              />
            ))}
          </View>
        ))}
        <View style={[styles.row, styles.total]}>
          <Text maxFontSizeMultiplier={1.2} style={[styles.label, styles.hole]}>
            Total
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={[styles.parNumber, styles.par]}>
            {PAR}
          </Text>
          {PLAYERS.map((one) => {
            const sum = sumOf(scores[one.id]);
            return (
              <View key={one.id} style={styles.sum}>
                <Text maxFontSizeMultiplier={1.2} style={styles.strokes}>
                  {sum.strokes}
                </Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.over}>
                  {signed(sum.over)}
                </Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        {box && player ? (
          <Pad
            title={`${player.name === "You" ? "Your" : `${player.name}'s`} strokes, hole ${box.hole}`}
            strokes={own}
            onStrokes={write}
          />
        ) : (
          <View style={styles.done}>
            <Button word="See your round" onPress={() => onPage("round")} />
          </View>
        )}
      </View>
    </View>
  );
}

type BoxProps = {
  name: string;
  strokes?: number;
  par: number;
  on: boolean;
  onPress: () => void;
};

/** One score. A ring means under par, a square means over, as on a paper card. */
function Box({ name, strokes, par, on, onPress }: BoxProps) {
  const under = strokes !== undefined && strokes < par;
  const over = strokes !== undefined && strokes > par;
  return (
    <Pressable
      role="button"
      aria-label={`${name}, ${strokes ?? "empty"}`}
      aria-pressed={on}
      onPress={onPress}
      style={styles.box}
    >
      <View style={[styles.score, over && styles.over1, under && styles.under, on && styles.on]}>
        <Text
          maxFontSizeMultiplier={1.15}
          style={[styles.number, under && !on && { color: colors.white }]}
        >
          {strokes ?? ""}
        </Text>
      </View>
    </Pressable>
  );
}

const number = { ...tight, fontFamily: fonts.heavy, fontSize: 24, lineHeight: 28 };
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  page: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 12 },
  title: {
    ...tight,
    paddingTop: 10,
    paddingBottom: 8,
    fontFamily: fonts.heavy,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  row: { flexDirection: "row", alignItems: "center" },
  ruled: { borderTopWidth: 1, borderTopColor: colors.line },
  tall: { minHeight: 44, justifyContent: "center" },
  label: {
    ...tight,
    paddingVertical: 5,
    fontFamily: fonts.strong,
    fontSize: 14,
    lineHeight: 19,
    color: colors.muted,
  },
  hole: { width: 52 },
  par: { width: 40 },
  person: { flex: 1, textAlign: "center", color: colors.ink },
  number: { ...number, color: colors.ink },
  parNumber: { ...number, fontFamily: fonts.narrow, color: colors.muted },
  box: { flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center" },
  score: { width: 38, height: 38, alignItems: "center", justifyContent: "center", borderRadius: 4 },
  over1: { borderWidth: 1.5, borderColor: colors.ink },
  under: { backgroundColor: colors.red, borderRadius: 19 },
  on: {
    borderWidth: 3,
    borderColor: colors.red,
    backgroundColor: colors.white,
    borderRadius: 4,
  },
  total: { paddingTop: 6, borderTopWidth: 2, borderTopColor: colors.ink },
  sum: { flex: 1, flexDirection: "row", alignItems: "baseline", justifyContent: "center", gap: 5 },
  strokes: { ...number, color: colors.ink },
  over: { ...tight, fontFamily: fonts.strong, fontSize: 14, color: colors.muted },
  foot: { paddingTop: 8, backgroundColor: colors.white },
  done: { paddingTop: 4, paddingHorizontal: 20 },
});
