import { BigShoulders_400Regular } from "@expo-google-fonts/big-shoulders/400Regular";
import { BigShoulders_600SemiBold } from "@expo-google-fonts/big-shoulders/600SemiBold";
import { HankenGrotesk_500Medium } from "@expo-google-fonts/hanken-grotesk/500Medium";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BoardPage } from "./board";
import { GAME, PUZZLES, START } from "./data";
import { add, type Game } from "./game";
import { Learn } from "./learn";
import { Moves } from "./moves";
import { PageTurn, usePages } from "./pages";
import { Tabs } from "./parts";
import { leaf, night, paper } from "./theme";

export type Page = "board" | "moves" | "learn";

const LOOKS = { board: night, moves: paper, learn: leaf };

/** Chess for two people and one phone: play, read the game back, solve a small mate. */
export default function ChessPlay({ start = "board" }: { start?: Page }) {
  const [ready] = useFonts({
    BigShoulders_400Regular,
    BigShoulders_600SemiBold,
    HankenGrotesk_500Medium,
  });
  const { page, way, go } = usePages<Page>("board", start);
  const [game, setGame] = useState<Game>(GAME);
  /** The game before this one, until the new one begins: a slip of the thumb loses nothing. */
  const [before, setBefore] = useState<Game | null>(null);
  /** How many moves the moves page shows. */
  const [at, setAt] = useState(17);
  const [puzzle, setPuzzle] = useState(0);
  const look = LOOKS[page];

  if (!ready) return <View style={[styles.screen, { backgroundColor: look.ground }]} />;

  const change = (next: Game, old: Game | null = null) => {
    setGame(next);
    setBefore(old);
    setAt(next.steps.length);
  };

  return (
    <GestureHandlerRootView style={[styles.screen, { backgroundColor: look.ground }]}>
      <PageTurn key={page} way={way}>
        {page === "board" && (
          <BoardPage
            game={game}
            canReturn={before !== null}
            onMove={(move) => change(add(game, move))}
            onBack={() =>
              before ? change(before) : change({ ...game, steps: game.steps.slice(0, -1) })
            }
            onNew={() => change({ start: START, steps: [] }, game.steps.length ? game : before)}
          />
        )}
        {page === "moves" && (
          <Moves game={game} at={Math.min(at, game.steps.length)} onStep={setAt} />
        )}
        {page === "learn" && (
          <Learn
            key={puzzle}
            puzzle={PUZZLES[puzzle]}
            onNext={() => setPuzzle((puzzle + 1) % PUZZLES.length)}
          />
        )}
      </PageTurn>
      <Tabs page={page} look={look} onOpen={go} />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, overflow: "hidden" } });
