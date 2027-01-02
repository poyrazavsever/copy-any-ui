import { Figtree_500Medium } from "@expo-google-fonts/figtree/500Medium";
import { Figtree_600SemiBold } from "@expo-google-fonts/figtree/600SemiBold";
import { Newsreader_300Light } from "@expo-google-fonts/newsreader/300Light";
import { Newsreader_400Regular } from "@expo-google-fonts/newsreader/400Regular";
import { useFonts } from "expo-font";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { CallSheet } from "./call";
import { CountPage } from "./count";
import { ageOn, BAG, type Count, PAST, RUNNING, SAMPLE } from "./data";
import { PageTurn, usePages } from "./pages";
import { Tabs } from "./parts";
import { PlanPage } from "./plan";
import { inRange } from "./sizes";
import { colors } from "./theme";
import { WeekPage } from "./week";

export type Page = "week" | "plan" | "count";

/** Waiting for a baby: the week you are in, what is planned, and the movements you feel. */
export default function BabyWait({ start = "week" }: { start?: Page }) {
  const [ready] = useFonts({
    Figtree_500Medium,
    Figtree_600SemiBold,
    Newsreader_300Light,
    Newsreader_400Regular,
  });
  const { page, way, go } = usePages<Page>("week", start);
  const [week, setWeek] = useState(inRange(ageOn(SAMPLE.today).weeks));
  const [bag, setBag] = useState(BAG);
  const [count, setCount] = useState<Count | null>(RUNNING);
  const [past, setPast] = useState(PAST);
  const [calling, setCalling] = useState(false);
  const now = useMinutes(SAMPLE.now);

  const finish = () => {
    if (count?.moves.length) {
      const { date, began, moves } = count;
      setPast([{ date, began, moves: moves.length, minutes: now - began }, ...past]);
    }
    setCount(null);
  };

  if (!ready) return <View style={styles.screen} />;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "week" && (
          <WeekPage week={week} onWeek={setWeek} onCall={() => setCalling(true)} />
        )}
        {page === "plan" && <PlanPage bag={bag} onBag={setBag} />}
        {page === "count" && (
          <CountPage
            count={count}
            past={past}
            now={now}
            onStart={() => setCount({ date: SAMPLE.today, began: now, moves: [] })}
            onMove={() =>
              setCount((one) => one && { ...one, moves: [...one.moves, now - one.began] })
            }
            onUndo={() => setCount((one) => one && { ...one, moves: one.moves.slice(0, -1) })}
            onDone={finish}
            onCall={() => setCalling(true)}
          />
        )}
      </PageTurn>
      <Tabs page={page} onPage={go} />
      <CallSheet open={calling} onClose={() => setCalling(false)} />
    </GestureHandlerRootView>
  );
}

/** The sample clock: starts at a fixed minute and runs on while the app is open. */
function useMinutes(first: number) {
  const [now, setNow] = useState(first);
  const opened = useRef(0);
  useEffect(() => {
    opened.current = Date.now();
    const timer = setInterval(
      () => setNow(first + Math.floor((Date.now() - opened.current) / 60_000)),
      1000,
    );
    return () => clearInterval(timer);
  }, [first]);
  return now;
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
