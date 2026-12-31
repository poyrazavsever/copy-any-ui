import { BigShoulders_900Black } from "@expo-google-fonts/big-shoulders/900Black";
import { Figtree_500Medium } from "@expo-google-fonts/figtree/500Medium";
import { Figtree_700Bold } from "@expo-google-fonts/figtree/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { FILMS, MOST, PICK, SAMPLE_SEATS } from "./data";
import { Films } from "./films";
import { PageTurn, usePages } from "./pages";
import { Seats } from "./seats";
import { colors } from "./theme";
import { Ticket } from "./ticket";

export type Page = "films" | "seats" | "ticket";

/** Cinema tickets: swipe to a film, pick a time and seats, keep the ticket. */
export default function FilmTicket({ start = "films" }: { start?: Page }) {
  const [ready] = useFonts({ BigShoulders_900Black, Figtree_500Medium, Figtree_700Bold });
  const { page, way, go } = usePages<Page>("films", start);
  const [pick, setPick] = useState(PICK);
  const [seats, setSeats] = useState(start === "seats" || start === "ticket" ? SAMPLE_SEATS : []);

  const film = FILMS[pick.film];
  const show = film?.shows[pick.show];
  if (!ready || !film || !show) return <View style={styles.screen} />;

  // Another film or time is another hall, so the seats are let go.
  const change = (next: typeof pick) => {
    setPick(next);
    setSeats([]);
  };
  const toggle = (seat: string) => {
    if (seats.includes(seat)) setSeats(seats.filter((one) => one !== seat));
    else if (seats.length < MOST) setSeats([...seats, seat].sort());
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "films" && (
          <Films
            pick={pick}
            onFilm={(index) => index !== pick.film && change({ film: index, show: 0 })}
            onShow={(index) => index !== pick.show && change({ ...pick, show: index })}
            onNext={() => go("seats")}
          />
        )}
        {page === "seats" && (
          <Seats
            film={film}
            show={show}
            seats={seats}
            onToggle={toggle}
            onBuy={() => go("ticket")}
            onBack={() => go("films")}
          />
        )}
        {page === "ticket" && (
          <Ticket
            film={film}
            show={show}
            seats={seats}
            onClose={() => {
              setSeats([]);
              go("films");
            }}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.plum },
});
