import { Outfit_300Light } from "@expo-google-fonts/outfit/300Light";
import { Outfit_400Regular } from "@expo-google-fonts/outfit/400Regular";
import { Outfit_500Medium } from "@expo-google-fonts/outfit/500Medium";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { PLACES } from "./data";
import { Day } from "./day";
import { PageTurn, usePages } from "./pages";
import { Places } from "./places";
import { colors } from "./theme";
import { Welcome } from "./welcome";

export type Page = "welcome" | "places" | "day";

/** Small desert journeys: choose a place, then scroll through its first day. */
export default function DuneTrip({ start = "welcome" }: { start?: Page }) {
  const [ready] = useFonts({ Outfit_300Light, Outfit_400Regular, Outfit_500Medium });
  const { page, way, go } = usePages<Page>("welcome", start);
  const [at, setAt] = useState(0);
  const [booked, setBooked] = useState<string[]>([]);
  const place = PLACES[at] ?? PLACES[0];

  if (!ready || !place) return <View style={styles.screen} />;

  const book = () =>
    setBooked(
      booked.includes(place.id) ? booked.filter((id) => id !== place.id) : [...booked, place.id],
    );

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "welcome" && <Welcome onStart={() => go("places")} />}
        {page === "places" && (
          <Places
            at={at}
            booked={booked}
            onMove={setAt}
            onOpen={() => go("day")}
            onBack={() => go("welcome")}
          />
        )}
        {page === "day" && (
          <Day
            place={place}
            booked={booked.includes(place.id)}
            onBook={book}
            onBack={() => go("places")}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.rustDeep },
});
