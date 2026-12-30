import { Lexend_400Regular } from "@expo-google-fonts/lexend/400Regular";
import { Lexend_500Medium } from "@expo-google-fonts/lexend/500Medium";
import { Lexend_600SemiBold } from "@expo-google-fonts/lexend/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { CHOSEN, FLIGHTS } from "./data";
import { Flights } from "./flights";
import { PageTurn, usePages } from "./pages";
import { Pass } from "./pass";
import { Seat } from "./seat";
import { colors } from "./theme";

export type Page = "flights" | "seat" | "pass";

/** From choosing a flight to the gate: flights, a seat, the boarding pass. */
export default function BoardingPass({ start = "flights" }: { start?: Page }) {
  const [ready] = useFonts({ Lexend_400Regular, Lexend_500Medium, Lexend_600SemiBold });
  const { page, way, go } = usePages<Page>("flights", start);
  const [chosen, setChosen] = useState(CHOSEN.flight);
  const [seat, setSeat] = useState(CHOSEN.seat);
  const flight = FLIGHTS.find((one) => one.id === chosen) ?? FLIGHTS[0];

  if (!ready || !flight) return <View style={styles.screen} />;

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "flights" && (
          <Flights flight={flight} onPick={setChosen} onNext={() => go("seat")} />
        )}
        {page === "seat" && (
          <Seat
            seat={seat}
            euros={flight.euros}
            onPick={setSeat}
            onNext={() => go("pass")}
            onBack={() => go("flights")}
          />
        )}
        {page === "pass" && <Pass flight={flight} seat={seat} onBack={() => go("seat")} />}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
