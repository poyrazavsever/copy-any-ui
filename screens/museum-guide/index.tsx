import { RedHatDisplay_300Light } from "@expo-google-fonts/red-hat-display/300Light";
import { RedHatDisplay_500Medium } from "@expo-google-fonts/red-hat-display/500Medium";
import { RedHatDisplay_700Bold } from "@expo-google-fonts/red-hat-display/700Bold";
import { useFonts } from "expo-font";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { find, HEARD, OPEN, ROOMS, type Room } from "./data";
import { Listen } from "./listen";
import { PageTurn, usePages } from "./pages";
import { PicturePage } from "./picture";
import { Rooms } from "./rooms";
import { Wall } from "./wall";

export type Page = "rooms" | "picture" | "listen";

/** A museum guide: the floor plan as menu, paintings to look into, and a number pad that talks. */
export default function MuseumGuide({ start = "rooms" }: { start?: Page }) {
  const [ready] = useFonts({
    RedHatDisplay_300Light,
    RedHatDisplay_500Medium,
    RedHatDisplay_700Bold,
  });
  const { page, way, go, back } = usePages<Page>("rooms", start);
  const [roomNumber, setRoomNumber] = useState(start === "rooms" ? "1" : "2");
  const [number, setNumber] = useState(OPEN);
  const [typed, setTyped] = useState(start === "listen" ? OPEN : "");
  const [at, setAt] = useState(start === "listen" ? HEARD : 0);
  const [playing, setPlaying] = useState(start === "listen");

  const talking = find(typed);
  const seconds = talking?.painting.seconds ?? 0;
  const running = playing && seconds > 0 && at < seconds;

  // No sound here, only the clock. Put your audio player's position in its place.
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setAt((now) => now + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);

  const room = ROOMS.find((other) => other.number === roomNumber) ?? (ROOMS[0] as Room);
  if (!ready) return <View style={[styles.screen, { backgroundColor: room.paint.wall }]} />;

  const type = (next: string) => {
    const found = find(next);
    setTyped(next);
    setAt(0);
    setPlaying(Boolean(found));
    // The page takes the colour of the room the number hangs in.
    if (found) setRoomNumber(found.room.number);
  };
  const look = (next: string) => {
    setNumber(next);
    setRoomNumber(find(next)?.room.number ?? roomNumber);
    go("picture");
  };
  const painting = find(number)?.painting ?? room.paintings[0];

  return (
    <GestureHandlerRootView style={styles.screen}>
      <Wall colour={room.paint.wall}>
        <PageTurn key={page} way={way}>
          {page === "rooms" && (
            <Rooms
              room={room}
              onRoom={setRoomNumber}
              onPicture={look}
              onListen={() => go("listen")}
            />
          )}
          {page === "picture" && (
            <PicturePage
              key={painting.number}
              room={room}
              painting={painting}
              onListen={() => {
                if (typed !== number) type(number);
                go("listen");
              }}
              onBack={back}
            />
          )}
          {page === "listen" && (
            <Listen
              typed={typed}
              paint={room.paint}
              at={at}
              playing={running}
              onType={type}
              onPlay={() => {
                if (at >= seconds) setAt(0);
                setPlaying(!running);
              }}
              onPicture={look}
              onBack={back}
            />
          )}
        </PageTurn>
      </Wall>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden" },
});
