import { PlusJakartaSans_500Medium } from "@expo-google-fonts/plus-jakarta-sans/500Medium";
import { PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BOOKINGS, type Booking, NOW, type RoomId, roomOf } from "./data";
import { Floor } from "./floor";
import { Mine } from "./mine";
import { RoomPage } from "./room";
import { colors } from "./theme";
import { PageTurn, usePages } from "./trail";

export type Page = "floor" | "room" | "mine";

/** Slide through the day, see which rooms light up, take one for an hour and give it back early. */
export default function RoomBook({ start = "floor" }: { start?: Page }) {
  const [ready] = useFonts({ PlusJakartaSans_500Medium, PlusJakartaSans_700Bold });
  const { page, way, go, back } = usePages<Page>("floor", start);
  const [bookings, setBookings] = useState(BOOKINGS);
  const [minute, setMinute] = useState(11 * 60);
  const [room, setRoom] = useState<RoomId>("kitchen");
  if (!ready) return <View style={styles.screen} />;

  const change = (id: number, part: Partial<Booking>) =>
    setBookings(bookings.map((one) => (one.id === id ? { ...one, ...part } : one)));

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "floor" && (
          <Floor
            bookings={bookings}
            minute={minute}
            onMinute={setMinute}
            onRoom={(id) => {
              setRoom(id);
              go("room");
            }}
            onMine={() => go("mine")}
          />
        )}
        {page === "room" && (
          <RoomPage
            room={roomOf(room)}
            bookings={bookings}
            minute={minute}
            onTake={(from, to) => {
              const id = Math.max(...bookings.map((one) => one.id)) + 1;
              setBookings([...bookings, { id, room, start: from, end: to, mine: true }]);
              setMinute(from);
              go("mine", true);
            }}
            onBack={back}
          />
        )}
        {page === "mine" && (
          <Mine
            bookings={bookings}
            onHere={(id) => change(id, { here: true })}
            onMove={(id, from) => {
              const one = bookings.find((each) => each.id === id);
              if (one) change(id, { start: from, end: from + one.end - one.start });
            }}
            onGiveBack={(one) =>
              one.start <= NOW
                ? change(one.id, { end: NOW })
                : setBookings(bookings.filter((each) => each.id !== one.id))
            }
            onBack={back}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.fog },
});
