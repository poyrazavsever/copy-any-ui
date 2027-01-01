import { FamiljenGrotesk_500Medium } from "@expo-google-fonts/familjen-grotesk/500Medium";
import { FamiljenGrotesk_700Bold } from "@expo-google-fonts/familjen-grotesk/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { BirdPage } from "./bird";
import { type BirdId, NOTES, TODAY } from "./data";
import { NotePage } from "./note";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { YearPage } from "./year";

export type Page = "year" | "bird" | "note";

/** The birds you saw this year, month by month on wires. Look one up, write a new one down. */
export default function BirdList({ start = "year" }: { start?: Page }) {
  const [ready] = useFonts({ FamiljenGrotesk_500Medium, FamiljenGrotesk_700Bold });
  const { page, way, go, back } = usePages<Page>(["year", "bird", "note"], start);
  const [notes, setNotes] = useState(NOTES);
  const [bird, setBird] = useState<BirdId>(start === "note" ? "kingfisher" : "robin");
  /** The note just saved: its bird still has to fly in. */
  const [fresh, setFresh] = useState<number>();
  if (!ready) return <View style={styles.screen} />;

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "year" && (
          <YearPage
            notes={notes}
            fresh={fresh}
            onBird={(id) => {
              setBird(id);
              setFresh(undefined);
              go("bird");
            }}
            onNote={() => {
              setBird("kingfisher");
              setFresh(undefined);
              go("note");
            }}
          />
        )}
        {page === "bird" && (
          <BirdPage id={bird} notes={notes} onNote={() => go("note")} onBack={back} />
        )}
        {page === "note" && (
          <NotePage
            bird={bird}
            onBird={setBird}
            onBack={back}
            onSave={(made) => {
              const id = notes.length + 1;
              setNotes([...notes, { ...made, id, bird, month: TODAY.month }]);
              setFresh(id);
              go("year");
            }}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.sky },
});
