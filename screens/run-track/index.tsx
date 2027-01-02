import { Onest_500Medium } from "@expo-google-fonts/onest/500Medium";
import { Onest_700Bold } from "@expo-google-fonts/onest/700Bold";
import { Syne_800ExtraBold } from "@expo-google-fonts/syne/800ExtraBold";
import { useFonts } from "expo-font";
import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { After } from "./after";
import { ALL_DONE, type Feeling, LAST_RUN, ON_THE_WAY, PLANS, type Plan, runAt } from "./data";
import { PageTurn, usePages } from "./pages";
import { Ready } from "./ready";
import { Run } from "./run";
import { colors } from "./theme";

export type Page = "ready" | "run" | "after";

/** Pick one of three runs, watch each kilometre close its ring, then read it bar by bar. */
export default function RunTrack({ start = "ready" }: { start?: Page }) {
  const [ready] = useFonts({ Onest_500Medium, Onest_700Bold, Syne_800ExtraBold });
  const [plan, setPlan] = useState<Plan>(PLANS[0]);
  const [seconds, setSeconds] = useState(start === "after" ? ALL_DONE : ON_THE_WAY);
  const [paused, setPaused] = useState(false);
  const [feeling, setFeeling] = useState<Feeling | null>(start === "after" ? "right" : null);
  const [last, setLast] = useState(LAST_RUN);
  // Android's back button must not throw a run away: it pauses it.
  const onBack = useCallback((page: Page) => {
    if (page === "run") setPaused(true);
    return page === "run";
  }, []);
  const { page, way, go, back } = usePages<Page>("ready", start, onBack);
  if (!ready) return <View style={styles.screen} />;

  const { km } = runAt(plan, seconds);

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "ready" && (
          <Ready
            plan={plan}
            last={last}
            onPick={setPlan}
            onStart={() => {
              setSeconds(0);
              setPaused(false);
              setFeeling(null);
              go("run");
            }}
          />
        )}
        {page === "run" && (
          <Run
            plan={plan}
            seconds={seconds}
            paused={paused}
            onSeconds={setSeconds}
            onPause={setPaused}
            onFinish={() => go(km < 0.05 ? "ready" : "after")}
          />
        )}
        {page === "after" && (
          <After
            plan={plan}
            seconds={seconds}
            feeling={feeling}
            onFeel={setFeeling}
            onBack={back}
            onSave={() => {
              setLast(`Last run today, ${Number(km.toFixed(1))} km`);
              go("ready");
            }}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
