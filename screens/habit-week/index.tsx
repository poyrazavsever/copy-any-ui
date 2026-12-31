import { Lexend_400Regular } from "@expo-google-fonts/lexend/400Regular";
import { Lexend_600SemiBold } from "@expo-google-fonts/lexend/600SemiBold";
import { Lexend_800ExtraBold } from "@expo-google-fonts/lexend/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { COLORS, create, EMPTY, HABITS, type Habit, SAMPLE, toggle } from "./data";
import { HabitPage } from "./habit";
import { NewHabit } from "./new";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Today } from "./today";

export type Page = "today" | "habit" | "new";

/** Four habits and their week, twelve weeks of each, and a page to start another. */
export default function HabitWeek({ start = "today" }: { start?: Page }) {
  const [ready] = useFonts({ Lexend_400Regular, Lexend_600SemiBold, Lexend_800ExtraBold });
  const { page, way, go, back } = usePages<Page>("today", start);
  const [habits, setHabits] = useState(HABITS);
  const [open, setOpen] = useState("read");
  const [draft, setDraft] = useState(start === "new" ? SAMPLE : EMPTY);
  const [made, setMade] = useState(0);
  // The list as it was before the last habit was deleted.
  const [before, setBefore] = useState<{ name: string; habits: Habit[] }>();

  if (!ready) return <View style={styles.screen} />;

  const habit = habits.find((one) => one.id === open);
  const tick = (id: string) => {
    setHabits(habits.map((one) => (one.id === id ? toggle(one) : one)));
    setBefore(undefined);
  };
  const remove = (gone: Habit) => {
    setBefore({ name: gone.name, habits });
    setHabits(habits.filter((one) => one !== gone));
    go("today");
  };
  const add = () => {
    setHabits([...habits, create(draft, `new-${made}`, habits.length)]);
    setMade(made + 1);
    setDraft(EMPTY);
    setBefore(undefined);
    go("today");
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "today" && (
          <Today
            habits={habits}
            deleted={before?.name}
            onUndo={() => {
              if (before) setHabits(before.habits);
              setBefore(undefined);
            }}
            onTick={tick}
            onOpen={(id) => {
              setOpen(id);
              go("habit");
            }}
            onNew={() => go("new")}
          />
        )}
        {page === "habit" && habit && (
          <HabitPage
            habit={habit}
            onTick={() => tick(habit.id)}
            onDelete={() => remove(habit)}
            onBack={back}
          />
        )}
        {page === "new" && (
          <NewHabit
            color={COLORS[habits.length % COLORS.length] ?? colors.mint}
            draft={draft}
            onDraft={setDraft}
            onAdd={add}
            onClose={back}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.green },
});
