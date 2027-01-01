import { AlbertSans_300Light } from "@expo-google-fonts/albert-sans/300Light";
import { AlbertSans_400Regular } from "@expo-google-fonts/albert-sans/400Regular";
import { AlbertSans_600SemiBold } from "@expo-google-fonts/albert-sans/600SemiBold";
import { useFonts } from "expo-font";
import { useEffect, useEffectEvent, useState } from "react";
import { StyleSheet, View } from "react-native";
import { isSolved } from "./data";
import { Days } from "./days";
import { Hint } from "./hint";
import { PageTurn, usePages } from "./pages";
import { Play } from "./play";
import { colors } from "./theme";
import { useGames } from "./use-games";

export type Page = "play" | "hint" | "days";

/** Sudoku for the thumb: take a number or a field first, ask for help without getting the answer. */
export default function NineGrid({ start = "play" }: { start?: Page }) {
  const [ready] = useFonts({ AlbertSans_300Light, AlbertSans_400Regular, AlbertSans_600SemiBold });
  const { page, way, go, back } = usePages<Page>("play", start);
  const play = useGames();
  const [timed, setTimed] = useState(false);
  const [checked, setChecked] = useState(false);

  // The time runs while you play, also when it is not shown: you may want to see it later.
  const running = page === "play" && !isSolved(play.game, play.pick);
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
        {page === "play" && (
          <Play
            play={play}
            timed={timed}
            checked={checked}
            onCheck={() => setChecked(true)}
            onHint={() => go("hint")}
            onDays={() => go("days")}
          />
        )}
        {page === "hint" && (
          <Hint
            game={play.game}
            pick={play.pick}
            onBack={back}
            onStand={(field) => {
              play.stand(field);
              back();
            }}
          />
        )}
        {page === "days" && (
          <Days
            games={play.games}
            pick={play.pick}
            timed={timed}
            checked={checked}
            onTimed={setTimed}
            onChecked={setChecked}
            onPlay={(pick) => {
              play.open(pick);
              back();
            }}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.page },
});
