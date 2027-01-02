import { RedHatDisplay_500Medium } from "@expo-google-fonts/red-hat-display/500Medium";
import { RedHatDisplay_700Bold } from "@expo-google-fonts/red-hat-display/700Bold";
import { RedHatDisplay_900Black } from "@expo-google-fonts/red-hat-display/900Black";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Cross } from "./cross";
import { BOOKING, type Booking, FARES, find } from "./data";
import { Deck, type Plan } from "./deck";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { TicketPage } from "./ticket";

export type Page = "cross" | "ticket" | "deck";

/** A ferry between two islands: pick a crossing, pay for who comes along, find your lane. */
export default function FerryPass({ start = "cross" }: { start?: Page }) {
  const [ready] = useFonts({
    RedHatDisplay_500Medium,
    RedHatDisplay_700Bold,
    RedHatDisplay_900Black,
  });
  const { page, way, go, back } = usePages<Page>("cross", start);
  const [wanted, setWanted] = useState<Booking>(BOOKING);
  // What is paid. Opened in the middle, the app already holds the sample ticket.
  const [ticket, setTicket] = useState<Booking | undefined>(
    start === "ticket" || start === "deck" ? BOOKING : undefined,
  );
  const [plan, setPlan] = useState<Plan>("move");

  if (!ready) return <View style={styles.screen} />;

  // The cars you want stay in mind, so they come back when you leave a full crossing.
  const most = FARES.find((fare) => fare.id === "cars")?.most ?? 0;
  const carsMost = Math.min(most, find(wanted.crossing).room);
  const booking = { ...wanted, cars: Math.min(wanted.cars, carsMost) };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "cross" && (
          <Cross
            picked={wanted.crossing}
            ticket={ticket}
            onPick={(crossing) => setWanted({ ...wanted, crossing })}
            onNext={() => go("ticket")}
          />
        )}
        {page === "ticket" && (
          <TicketPage
            booking={booking}
            ticket={ticket}
            carsMost={carsMost}
            onCount={(kind, count) => setWanted({ ...wanted, [kind]: count })}
            onPay={() => setTicket(booking)}
            onDeck={() => go("deck")}
            onBack={back}
          />
        )}
        {page === "deck" && ticket && (
          <Deck
            ticket={ticket}
            plan={plan}
            onPlan={setPlan}
            onTicket={() => go("ticket")}
            onBack={back}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
