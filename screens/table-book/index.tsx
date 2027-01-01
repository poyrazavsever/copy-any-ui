import { AlbertSans_500Medium } from "@expo-google-fonts/albert-sans/500Medium";
import { AlbertSans_700Bold } from "@expo-google-fonts/albert-sans/700Bold";
import { YoungSerif_400Regular } from "@expo-google-fonts/young-serif/400Regular";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { PLACES, tableFor } from "./data";
import { PageTurn, usePages } from "./pages";
import { Place } from "./place";
import { TablePage } from "./table";
import { colors } from "./theme";
import { Tonight } from "./tonight";

export type Page = "tonight" | "place" | "table";

/** Four places with their free times, one dinner room from above, and a table by the window. */
export default function TableBook({ start = "tonight" }: { start?: Page }) {
  const [ready] = useFonts({ AlbertSans_500Medium, AlbertSans_700Bold, YoungSerif_400Regular });
  const { page, way, go, back } = usePages<Page>("tonight", start);
  const [placeId, setPlaceId] = useState("lowlight");
  const [time, setTime] = useState("20:00");
  const [people, setPeople] = useState(2);
  const [table, setTable] = useState(2);
  const [booked, setBooked] = useState(false);
  const place = PLACES.find((one) => one.id === placeId);
  if (!ready || !place) return <View style={styles.screen} />;

  const changePeople = (next: number) => {
    setPeople(next);
    setTable(tableFor(next, table));
  };
  const choose = (id: string, at: string) => {
    if (id !== placeId || at !== time) setBooked(false);
    setPlaceId(id);
    setTime(at);
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "tonight" && (
          <Tonight
            people={people}
            onPeople={(next) => {
              setBooked(false);
              changePeople(next);
            }}
            onPlace={(one) => {
              if (one.id !== placeId) choose(one.id, one.times[0] ?? "");
              go("place");
            }}
            onTime={(one, at) => {
              choose(one.id, at);
              go("table");
            }}
          />
        )}
        {page === "place" && (
          <Place
            place={place}
            time={time}
            onTime={(at) => choose(placeId, at)}
            onNext={() => go("table")}
            onBack={back}
          />
        )}
        {page === "table" && (
          <TablePage
            place={place}
            time={time}
            people={people}
            table={table}
            booked={booked}
            onPeople={changePeople}
            onTable={setTable}
            onBook={setBooked}
            onBack={back}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.night },
});
