import { FamiljenGrotesk_400Regular } from "@expo-google-fonts/familjen-grotesk/400Regular";
import { FamiljenGrotesk_500Medium } from "@expo-google-fonts/familjen-grotesk/500Medium";
import { FamiljenGrotesk_700Bold } from "@expo-google-fonts/familjen-grotesk/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { TRIP, type Trip, trainsFor } from "./data";
import { PageTurn, usePages } from "./pages";
import { Search } from "./search";
import { colors } from "./theme";
import { Ticket } from "./ticket";
import { Trains } from "./trains";

export type Page = "search" | "trains" | "ticket";

/** Train tickets: pick two stations, pick a train, travel. */
export default function RailTrip({ start = "search" }: { start?: Page }) {
  const [ready] = useFonts({
    FamiljenGrotesk_400Regular,
    FamiljenGrotesk_500Medium,
    FamiljenGrotesk_700Bold,
  });
  const { page, way, go } = usePages<Page>("search", start);
  const [trip, setTrip] = useState<Trip>(TRIP);
  const change = (part: Partial<Trip>) => setTrip({ ...trip, ...part });

  if (!ready) return <View style={styles.screen} />;

  const trains = trainsFor(trip.from, trip.to);
  const train = trains.find((one) => one.id === trip.train) ?? trains[0];

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "search" && <Search trip={trip} onChange={change} onFind={() => go("trains")} />}
        {page === "trains" && (
          <Trains
            trip={trip}
            trains={trains}
            onPick={(id) => change({ train: id })}
            onBuy={() => go("ticket")}
            onBack={() => go("search")}
          />
        )}
        {page === "ticket" && train && (
          <Ticket
            trip={trip}
            train={train}
            onBack={() => go("trains")}
            onDone={() => go("search")}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.cream },
});
