import { Onest_500Medium } from "@expo-google-fonts/onest/500Medium";
import { Onest_700Bold } from "@expo-google-fonts/onest/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Cards } from "./cards";
import { type Answers, DECKS, deckOf, due, FINISHED, HALF_WAY } from "./data";
import { Decks } from "./decks";
import { Done } from "./done";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";

export type Page = "decks" | "cards" | "done";

const SAMPLE: Record<Page, Answers> = { decks: {}, cards: HALF_WAY, done: FINISHED };

/** Study cards: piles as thick as what is due, a card you turn and swipe, and the days ahead. */
export default function FlashCards({ start = "decks" }: { start?: Page }) {
  const [ready] = useFonts({ Onest_500Medium, Onest_700Bold });
  const { page, way, go } = usePages<Page>("decks", start);
  const [answers, setAnswers] = useState(SAMPLE[start] ?? SAMPLE.decks);
  const [deckId, setDeckId] = useState("hand");

  if (!ready) return <View style={styles.screen} />;

  const deck = deckOf(deckId);
  const said = answers[deckId] ?? [];
  const next = DECKS.find((other) => due(other, answers) > 0);

  const open = (id: string) => {
    setDeckId(id);
    go(due(deckOf(id), answers) ? "cards" : "done");
  };
  const say = (all: boolean[]) => {
    setAnswers({ ...answers, [deckId]: all });
    if (all.length === deck.cards.length) go("done");
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "decks" && <Decks answers={answers} onOpen={open} />}
        {page === "cards" && (
          <Cards deck={deck} said={said} onSay={say} onBack={() => go("decks")} />
        )}
        {page === "done" && (
          <Done
            deck={deck}
            said={said}
            next={next}
            onNext={() => next && open(next.id)}
            onBack={() => go("decks")}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.paper },
});
