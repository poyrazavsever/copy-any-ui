import { AlbertSans_500Medium } from "@expo-google-fonts/albert-sans/500Medium";
import { AlbertSans_700Bold } from "@expo-google-fonts/albert-sans/700Bold";
import { Newsreader_400Regular } from "@expo-google-fonts/newsreader/400Regular";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Book } from "./book";
import { Courses } from "./courses";
import { HOURS, TABLE, TAKEN, type Table } from "./data";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";

export type Page = "courses" | "book";

/** A small restaurant with one menu a night: look through the five courses, then book a table. */
export default function ChefTable({ start = "courses" }: { start?: Page }) {
  const [ready] = useFonts({ AlbertSans_500Medium, AlbertSans_700Bold, Newsreader_400Regular });
  const { page, way, go } = usePages<Page>("courses", start);
  const [course, setCourse] = useState(2);
  const [table, setTable] = useState(TABLE);
  const [booked, setBooked] = useState(false);

  if (!ready) return <GestureHandlerRootView style={styles.screen} />;

  // A day where your hour is taken moves you to the first free one.
  const change = (next: Table) => {
    const free = (hour: string) => !TAKEN.includes(`${next.day} ${hour}`);
    setTable(free(next.hour) ? next : { ...next, hour: HOURS.find(free) ?? next.hour });
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "courses" && (
          <Courses course={course} onCourse={setCourse} onBook={() => go("book")} />
        )}
        {page === "book" && (
          <Book
            table={table}
            booked={booked}
            onTable={change}
            onBooked={setBooked}
            onBack={() => go("courses")}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.petrol },
});
