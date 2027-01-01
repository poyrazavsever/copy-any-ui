import { X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Game, type Pick, puzzleOf } from "./data";
import { Grid } from "./grid";
import { type Board, nextStep, SEEN } from "./logic";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

/** What to look at, in one sentence, and where. Never the number for the field and the field at once. */
function explain(board: Board, solution: Board) {
  const wrong = board.findIndex((one, field) => one !== 0 && one !== solution[field]);
  if (wrong >= 0)
    return {
      words: "First take one number back. It does not fit.",
      lit: [wrong, ...(SEEN[wrong] ?? [])],
      digit: null,
      field: wrong,
      show: "Show me which",
    };
  const step = nextStep(board);
  if (!step) return null;
  if (step.kind === "place")
    return {
      words: `In the lit ${step.unit.kind}, only one field is left for a ${step.digit}.`,
      lit: step.unit.fields,
      digit: step.digit,
      field: step.field,
      show: "Show the field",
    };
  return {
    words: "One of the lit fields sees eight numbers. Only the ninth fits there.",
    lit: [step.field, ...(SEEN[step.field] ?? [])],
    digit: null,
    field: step.field,
    show: "Show the field",
  };
}

type Props = {
  game: Game;
  pick: Pick;
  onBack: () => void;
  /** Goes back and stands on the field. */
  onStand: (field: number) => void;
};

/** The next step, and the board with only the place that matters still light. */
export function Hint({ game, pick, onBack, onStand }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [shown, setShown] = useState(false);
  const { given, solution } = puzzleOf(pick);
  const hint = explain(game.board, solution);
  const size = Math.min(width - 40, height * 0.5, 520);
  const big = Math.min(width * 0.085, height * 0.046, 38);

  return (
    <View style={[styles.page, { paddingTop: insets.top + 4 }]}>
      <Pressable
        role="button"
        aria-label="Close"
        onPress={onBack}
        style={({ pressed }) => [styles.close, pressed && { opacity: 0.5 }]}
      >
        <X size={26} strokeWidth={1.7} color={colors.ink} />
      </Pressable>
      <ScrollView contentContainerStyle={styles.body}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.2}
          style={[styles.words, { fontSize: big, lineHeight: big * 1.2 }]}
        >
          {hint?.words ?? "Nothing left to explain. It is solved."}
        </Text>
        <Grid
          size={size}
          given={given}
          board={game.board}
          notes={{}}
          digit={hint?.digit ?? null}
          field={shown && hint ? hint.field : null}
          lit={hint?.lit}
        />
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        {hint && !shown && <Button word={hint.show} quiet onPress={() => setShown(true)} />}
        {hint && shown ? (
          <Button word="Go to this field" onPress={() => onStand(hint.field)} />
        ) : (
          <Button word="I see it" onPress={onBack} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  close: {
    width: 48,
    height: 48,
    marginLeft: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { flexGrow: 1, justifyContent: "space-between", gap: 20, padding: 20, paddingTop: 8 },
  words: { ...tight, fontFamily: fonts.slim, letterSpacing: -0.6, color: colors.ink },
  foot: { flexDirection: "row", gap: 10, paddingHorizontal: 20, paddingTop: 8 },
});
