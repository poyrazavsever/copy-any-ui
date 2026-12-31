import { Fredoka_400Regular } from "@expo-google-fonts/fredoka/400Regular";
import { Fredoka_500Medium } from "@expo-google-fonts/fredoka/500Medium";
import { useFonts } from "expo-font";
import { useEffect, useRef, useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BEFORE, DAY, ENTRIES, type Entry, type Feed, NOW, TODAY } from "./data";
import { DayPage } from "./day";
import { Now } from "./now";
import { PageTurn, usePages } from "./pages";
import { day } from "./theme";
import { Week } from "./week";

export type Page = "now" | "day" | "week";

/** Baby tracker: what was last and three big buttons, the day as one band, the week as seven. */
export default function BabyDay({ start = "now" }: { start?: Page }) {
  const [ready] = useFonts({ Fredoka_400Regular, Fredoka_500Medium });
  const { page, way, go } = usePages<Page>("now", start);
  const [entries, setEntries] = useState(ENTRIES);
  const [now, setNow] = useState(NOW);
  const [feeding, setFeeding] = useState<Feed | null>(null);
  const made = useRef(0);

  // The sample clock starts at NOW and runs in real minutes, until the day is over.
  useEffect(() => {
    const timer = setInterval(() => setNow((minute) => Math.min(minute + 1, DAY)), 60_000);
    return () => clearInterval(timer);
  }, []);

  // The feed timer lives here, so it goes on while you look at another page.
  const drinking = feeding !== null;
  useEffect(() => {
    if (!drinking) return;
    const timer = setInterval(
      () => setFeeding((feed) => feed && { ...feed, seconds: feed.seconds + 1 }),
      1000,
    );
    return () => clearInterval(timer);
  }, [drinking]);

  if (!ready) return <GestureHandlerRootView style={styles.screen} />;

  const add = (entry: Omit<Entry, "id">) => {
    made.current += 1;
    setEntries([...entries, { ...entry, id: `new${made.current}` }]);
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "now" && (
          <Now
            entries={entries}
            now={now}
            feeding={feeding}
            onAdd={add}
            onChange={setEntries}
            onFeeding={setFeeding}
            onOpen={go}
          />
        )}
        {page === "day" && (
          <DayPage
            name={TODAY}
            entries={entries}
            now={now}
            onRemove={(id) => setEntries(entries.filter((one) => one.id !== id))}
            onOpen={go}
          />
        )}
        {page === "week" && (
          <Week
            days={[...BEFORE, { name: TODAY, short: TODAY.slice(0, 1), entries }]}
            now={now}
            onOpen={go}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: day.ground },
});
