import { RedHatDisplay_600SemiBold } from "@expo-google-fonts/red-hat-display/600SemiBold";
import { RedHatDisplay_700Bold } from "@expo-google-fonts/red-hat-display/700Bold";
import { RedHatDisplay_800ExtraBold } from "@expo-google-fonts/red-hat-display/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { LIVE, type Match, matchOf, PAST, pointsOf } from "./data";
import { MatchPage } from "./match";
import { PageTurn, usePages } from "./pages";
import { Tabs } from "./parts";
import { PointPage } from "./point";
import { other, play, type Side } from "./score";
import { SeasonPage } from "./season";
import { colors } from "./theme";

export type Page = "point" | "match" | "season";

/** Keep score of a tennis match from the side of the court, and see who is ahead this season. */
export default function TennisMatch({ start = "point" }: { start?: Page }) {
  const [ready] = useFonts({
    RedHatDisplay_600SemiBold,
    RedHatDisplay_700Bold,
    RedHatDisplay_800ExtraBold,
  });
  const { page, way, go, back } = usePages<Page>(["point", "match", "season"], start);
  // The match is only its list of points. Every score on every page is counted from it.
  const [points, setPoints] = useState<Side[]>(() => pointsOf(LIVE));
  const [first, setFirst] = useState<Side>(LIVE.first);
  const [past, setPast] = useState<Match[]>(PAST);
  const [opened, setOpened] = useState<string>();
  if (!ready) return <View style={styles.screen} />;

  const live = matchOf(LIVE.id, LIVE.day, first, points);
  const shown = past.find((match) => match.id === opened) ?? live;

  const startNew = () => {
    setPast((now) => [{ ...live, id: `${LIVE.id}-${now.length}` }, ...now]);
    setPoints([]);
    // Whoever received first last time serves first now.
    setFirst(other(first));
  };
  const open = (id: string) => {
    setOpened(id);
    // The match you are in the middle of is scored on the court.
    go(id === LIVE.id && !play(points, first).winner ? "point" : "match");
  };
  const turn = (to: Page) => {
    // The tab always means the match of today.
    if (to === "match") setOpened(undefined);
    go(to);
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page === "match" ? shown.id : page} way={way}>
        {page === "point" && (
          <PointPage
            points={points}
            first={first}
            // A tap too many after the last point changes nothing.
            onPoint={(side) => setPoints((now) => (play(now, first).winner ? now : [...now, side]))}
            onUndo={() => setPoints((now) => now.slice(0, -1))}
            onFirst={setFirst}
            onNew={startNew}
          />
        )}
        {page === "match" && (
          <MatchPage
            day={shown.day}
            points={pointsOf(shown)}
            first={shown.first}
            onBack={shown.id === LIVE.id ? undefined : back}
          />
        )}
        {page === "season" && (
          <SeasonPage matches={points.length > 0 ? [live, ...past] : past} onOpen={open} />
        )}
      </PageTurn>
      <Tabs page={page} onPage={turn} />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.deep },
});
