import { Sora_400Regular } from "@expo-google-fonts/sora/400Regular";
import { Sora_500Medium } from "@expo-google-fonts/sora/500Medium";
import { Sora_600SemiBold } from "@expo-google-fonts/sora/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { FOCUSED, NEXT, TASKS } from "./data";
import { Done } from "./done";
import { Focus } from "./focus";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Today } from "./today";
import { useTimer } from "./use-timer";

export type Page = "today" | "focus" | "done";

/** A red disc is the timer: pull its edge to set the minutes, and it empties while you work. */
export default function FocusTimer({ start = "today" }: { start?: Page }) {
  const [ready] = useFonts({ Sora_400Regular, Sora_500Medium, Sora_600SemiBold });
  const { page, way, go } = usePages<Page>("today", start);
  const [tasks, setTasks] = useState(TASKS);
  const [picked, setPicked] = useState(NEXT);
  const task = tasks.find((other) => other.id === picked);
  const planned = task?.minutes ?? 25;
  /** Minutes of the session that just ended. They count once you leave the last page. */
  const [worked, setWorked] = useState(planned);
  const [focused, setFocused] = useState(FOCUSED);
  const timer = useTimer(planned, (minutes) => {
    setWorked(minutes);
    go("done");
  });

  if (!ready) return <GestureHandlerRootView style={styles.screen} />;

  const pick = (id: string) => {
    setPicked(id);
    timer.set(tasks.find((other) => other.id === id)?.minutes ?? 25);
  };
  const close = (finished: boolean) => {
    const next = tasks.map((other) => (other.id === picked ? { ...other, done: finished } : other));
    setTasks(next);
    setFocused(focused + worked);
    const up = finished ? next.find((other) => !other.done) : task;
    if (up) {
      setPicked(up.id);
      timer.set(up.minutes);
    }
    go("today");
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "today" && (
          <Today
            tasks={tasks}
            picked={picked}
            focused={focused}
            timer={timer}
            onPick={pick}
            onFocus={() => go("focus")}
          />
        )}
        {page === "focus" && (
          <Focus name={task?.name ?? ""} timer={timer} onBack={() => go("today")} />
        )}
        {page === "done" && (
          <Done
            name={task?.name ?? ""}
            worked={worked}
            total={focused + worked}
            onFinished={() => close(true)}
            onMore={() => close(false)}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.eggshell },
});
