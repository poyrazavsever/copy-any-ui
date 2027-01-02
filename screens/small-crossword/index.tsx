import { InstrumentSans_500Medium } from "@expo-google-fonts/instrument-sans/500Medium";
import { InstrumentSans_600SemiBold } from "@expo-google-fonts/instrument-sans/600SemiBold";
import { Newsreader_400Regular } from "@expo-google-fonts/newsreader/400Regular";
import { useFonts } from "expo-font";
import { useEffect, useEffectEvent } from "react";
import { StyleSheet, View } from "react-native";
import { CluesPage } from "./clues";
import { PageTurn, usePages } from "./pages";
import { PuzzlePage } from "./puzzle";
import { colors } from "./theme";
import { usePuzzle } from "./use-puzzle";
import { WeekPage } from "./week";

export type Page = "puzzle" | "clues" | "week";

/** A daily crossword of seven by seven. Put in your own puzzle and times in data.ts. */
export default function SmallCrossword({ start = "puzzle" }: { start?: Page }) {
  const [ready] = useFonts({
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
    Newsreader_400Regular,
  });
  const { page, way, go, back } = usePages<Page>("puzzle", start);
  const play = usePuzzle();

  // The clock stands still while you look at your week.
  const running = ready && page !== "week" && !play.solved;
  const tick = useEffectEvent(play.tick);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => tick(), 1000);
    return () => clearInterval(timer);
  }, [running]);

  if (!ready) return <View style={styles.screen} />;

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "puzzle" && (
          <PuzzlePage play={play} onClues={() => go("clues")} onWeek={() => go("week")} />
        )}
        {page === "clues" && (
          <CluesPage
            letters={play.letters}
            entry={play.entry}
            onBack={back}
            onPick={(entry) => {
              play.open(entry);
              back();
            }}
          />
        )}
        {page === "week" && <WeekPage seconds={play.seconds} solved={play.solved} onBack={back} />}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.ink },
});
