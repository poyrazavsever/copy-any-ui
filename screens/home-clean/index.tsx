import { Outfit_400Regular } from "@expo-google-fonts/outfit/400Regular";
import { Outfit_500Medium } from "@expo-google-fonts/outfit/500Medium";
import { Outfit_600SemiBold } from "@expo-google-fonts/outfit/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Book } from "./book";
import { type Booking, type RoomId, SAMPLE } from "./data";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Time } from "./time";
import { Visit } from "./visit";

export type Page = "book" | "time" | "visit";

/** Book a cleaning by tapping the rooms on a plan of your home, then follow the visit. */
export default function HomeClean({ start = "book" }: { start?: Page }) {
  const [ready] = useFonts({ Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold });
  const { page, way, go, back } = usePages<Page>("book", start);
  const [booking, setBooking] = useState(SAMPLE);
  const [done, setDone] = useState<number>();

  if (!ready) return <View style={styles.screen} />;

  const change = (part: Partial<Booking>) => setBooking({ ...booking, ...part });
  const flip = (id: RoomId) =>
    change({
      rooms: booking.rooms.includes(id)
        ? booking.rooms.filter((one) => one !== id)
        : [...booking.rooms, id],
    });

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "book" && <Book chosen={booking.rooms} onRoom={flip} onNext={() => go("time")} />}
        {page === "time" && (
          <Time
            booking={booking}
            onChange={change}
            onNext={() => {
              setDone(undefined);
              go("visit");
            }}
            onBack={() => go("book")}
          />
        )}
        {page === "visit" && (
          <Visit
            booking={booking}
            done={done}
            onDone={setDone}
            onMove={() => (start === "visit" ? go("time") : back())}
            onCancel={() => go("book")}
            onAgain={() => go("book")}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
