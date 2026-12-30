import { BricolageGrotesque_400Regular } from "@expo-google-fonts/bricolage-grotesque/400Regular";
import { BricolageGrotesque_600SemiBold } from "@expo-google-fonts/bricolage-grotesque/600SemiBold";
import { BricolageGrotesque_700Bold } from "@expo-google-fonts/bricolage-grotesque/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { OPEN_NOTE, TASKS, type Task, TODAY } from "./data";
import { Month } from "./month";
import { Note } from "./note";
import { PageTurn, usePages } from "./pages";
import { Tasks } from "./tasks";
import { colors } from "./theme";

export type Page = "tasks" | "month" | "note";

/** A day of tasks as wide blocks of colour: swipe one done and the others take its room. */
export default function BoldTasks({ start = "tasks" }: { start?: Page }) {
  const [ready] = useFonts({
    BricolageGrotesque_400Regular,
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
  });
  const { page, way, go } = usePages<Page>("tasks", start);
  const [tasks, setTasks] = useState(TASKS);
  const [day, setDay] = useState(TODAY);
  const [openId, setOpenId] = useState(OPEN_NOTE);
  /** What was ticked off, newest last, so undo brings the right one back. */
  const [ticked, setTicked] = useState<string[]>([]);

  if (!ready) return <GestureHandlerRootView style={styles.screen} />;

  // A new task counts once it has a name.
  const named = tasks.filter((task) => task.name.trim());
  const today = named.filter((task) => task.day === day);
  const open = tasks.find((task) => task.id === openId);
  const last = ticked.filter((id) => today.some((task) => task.id === id && task.done)).pop();

  const change = (id: string, part: Partial<Task>) =>
    setTasks((now) => now.map((task) => (task.id === id ? { ...task, ...part } : task)));
  const tick = (id: string) => {
    change(id, { done: true });
    setTicked((now) => [...now.filter((other) => other !== id), id]);
  };
  const add = () => {
    const id = `new${tasks.length}`;
    const color = (["coral", "sky", "cream"] as const)[today.length % 3] ?? "coral";
    setTasks([...named, { id, day, name: "", color, note: "", steps: [], done: false }]);
    setOpenId(id);
    go("note");
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "tasks" && (
          <Tasks
            // Another day starts with fresh blocks instead of folding the old ones.
            key={day}
            day={day}
            tasks={today}
            next={named.find((task) => task.day > day && !task.done)?.day}
            onDay={setDay}
            onTick={tick}
            onUndo={last ? () => change(last, { done: false }) : undefined}
            onOpen={(id) => {
              setOpenId(id);
              go("note");
            }}
            onAdd={add}
            onMonth={() => go("month")}
          />
        )}
        {page === "month" && (
          <Month day={day} tasks={named} onDay={setDay} onBack={() => go("tasks")} />
        )}
        {page === "note" && open && (
          <Note
            task={open}
            onChange={(part) => change(open.id, part)}
            onDone={() => {
              if (open.done) change(open.id, { done: false });
              else tick(open.id);
              go("tasks");
            }}
            onRemove={() => {
              setTasks(tasks.filter((task) => task.id !== open.id));
              go("tasks");
            }}
            onBack={() => go("tasks")}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.black },
});
