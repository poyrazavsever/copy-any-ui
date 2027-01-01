import { BricolageGrotesque_500Medium } from "@expo-google-fonts/bricolage-grotesque/500Medium";
import { BricolageGrotesque_700Bold } from "@expo-google-fonts/bricolage-grotesque/700Bold";
import { useFonts } from "expo-font";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { BEFORE, STEPS, STEPS_A_SECOND, TODAY, WALKED } from "./data";
import { DayPage } from "./day";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Walk } from "./walk";
import { Week } from "./week";

export type Page = "day" | "walk" | "week";

/** Walking: the day as a trail over a hill, a walk on the map, the week as seven paths. */
export default function WalkSteps({ start = "day" }: { start?: Page }) {
  const [ready] = useFonts({ BricolageGrotesque_500Medium, BricolageGrotesque_700Bold });
  const { page, way, go, back } = usePages<Page>("day", start);
  const [steps, setSteps] = useState(STEPS);
  const [walk, setWalk] = useState<number | null>(start === "walk" ? WALKED : null);
  const [running, setRunning] = useState(true);

  // The walk lives here, so it goes on while you look at another page.
  const walking = walk !== null && running;
  useEffect(() => {
    if (!walking) return;
    const timer = setInterval(() => setWalk((now) => (now !== null ? now + 1 : now)), 1000);
    return () => clearInterval(timer);
  }, [walking]);

  if (!ready) return <View style={styles.screen} />;

  const stop = () => {
    setSteps(steps + Math.round((walk ?? 0) * STEPS_A_SECOND));
    setWalk(null);
    back();
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "day" && (
          <DayPage
            steps={steps}
            walk={walk}
            onWalk={() => {
              if (walk === null) {
                setWalk(0);
                setRunning(true);
              }
              go("walk");
            }}
            onWeek={() => go("week")}
          />
        )}
        {page === "walk" && (
          <Walk
            seconds={walk ?? 0}
            running={running}
            onRunning={setRunning}
            onStop={stop}
            onBack={back}
          />
        )}
        {page === "week" && <Week days={[...BEFORE, { name: TODAY, steps }]} onBack={back} />}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.sand },
});
