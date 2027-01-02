import { FamiljenGrotesk_500Medium } from "@expo-google-fonts/familjen-grotesk/500Medium";
import { FamiljenGrotesk_700Bold } from "@expo-google-fonts/familjen-grotesk/700Bold";
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { useEffect, useMemo, useState } from "react";
import { BackHandler, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { OPENS_AT, PLAN, TODAY, WEEK, workout } from "./data";
import { DonePage } from "./done";
import { PageFade } from "./parts";
import { lengthOf, type Plan, stepsOf } from "./plan";
import { RoundsPage } from "./rounds";
import { colors } from "./theme";
import { TimerPage } from "./timer";
import { useClock } from "./use-clock";

export type Page = "timer" | "rounds" | "done";

const GROUND = { timer: colors.coral, rounds: colors.white, done: colors.yellow };
const SAMPLE = workout(TODAY, PLAN);

/** An interval timer that fills the screen, the rounds it runs, and the week it makes. */
export default function RoundTimer({ start = "timer" }: { start?: Page }) {
  const [ready] = useFonts({ FamiljenGrotesk_500Medium, FamiljenGrotesk_700Bold });
  const [page, setPage] = useState<Page>(start);
  const [moved, setMoved] = useState(false);
  const [plan, setPlan] = useState(PLAN);
  const [week, setWeek] = useState(start === "done" ? [...WEEK, SAMPLE] : WEEK);
  const [finished, setFinished] = useState(start === "done" ? SAMPLE.seconds : null);
  const steps = useMemo(() => stepsOf(plan), [plan]);

  const go = (to: Page) => {
    setMoved(true);
    setPage(to);
  };

  const clock = useClock({
    steps,
    from: start === "timer" ? OPENS_AT : 0,
    running: start === "timer",
    onEnd: (seconds) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setWeek((now) => [...now, { day: TODAY, plan, seconds }]);
      setFinished(seconds);
      go("done");
    },
  });

  const toRounds = () => {
    if (clock.running) clock.pause();
    go("rounds");
  };

  // Android's back button leads to the rounds, then out of the app.
  // biome-ignore lint/correctness/useExhaustiveDependencies: toRounds is new on every render
  useEffect(() => {
    if (page === "rounds") return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      toRounds();
      return true;
    });
    return () => listener.remove();
  }, [page, clock.running]);

  // Other numbers are another workout, so a waiting one is dropped.
  const change = (to: Plan) => {
    setPlan(to);
    clock.reset();
  };

  if (!ready) return <View style={[styles.screen, { backgroundColor: GROUND[page] }]} />;

  return (
    <GestureHandlerRootView style={[styles.screen, { backgroundColor: GROUND[page] }]}>
      <PageFade key={page} first={!moved}>
        {page === "timer" && (
          <TimerPage plan={plan} steps={steps} clock={clock} onRounds={toRounds} />
        )}
        {page === "rounds" && (
          <RoundsPage
            plan={plan}
            steps={steps}
            waiting={clock.at > 0 ? Math.ceil(lengthOf(steps) - clock.at / 1000) : null}
            onPlan={change}
            onStart={() => {
              clock.restart();
              go("timer");
            }}
            onGoOn={() => {
              clock.play();
              go("timer");
            }}
            onWeek={() => {
              setFinished(null);
              go("done");
            }}
          />
        )}
        {page === "done" && (
          <DonePage
            week={week}
            finished={finished}
            onBack={() => go("rounds")}
            onAgain={(again) => {
              change(again);
              go("rounds");
            }}
          />
        )}
      </PageFade>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, overflow: "hidden" } });
