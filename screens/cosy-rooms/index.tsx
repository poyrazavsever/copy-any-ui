import { Figtree_500Medium } from "@expo-google-fonts/figtree/500Medium";
import { Figtree_600SemiBold } from "@expo-google-fonts/figtree/600SemiBold";
import { YoungSerif_400Regular } from "@expo-google-fonts/young-serif/400Regular";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { EVENING, ROOMS, type Room, type RoomId } from "./data";
import { Home } from "./home";
import { PageTurn, usePages } from "./pages";
import { RoomPage } from "./room";
import { colors } from "./theme";

export type Page = "room" | "home";

/** Rooms at home: touch a lamp, a blind or a speaker in the photo itself, or set the evening for all. */
export default function CosyRooms({ start = "room" }: { start?: Page }) {
  const [ready] = useFonts({ YoungSerif_400Regular, Figtree_500Medium, Figtree_600SemiBold });
  const { page, way, go } = usePages<Page>("room", start);
  const [rooms, setRooms] = useState(ROOMS);
  const [open, setOpen] = useState<RoomId>("living");
  /** How the rooms were before the evening scene, to go back to. */
  const [before, setBefore] = useState<Room[] | null>(null);

  if (!ready) return <View style={styles.screen} />;

  const room = rooms.find((one) => one.id === open) ?? ROOMS[0];
  const change = (device: string, value: number) =>
    setRooms((now) =>
      now.map((one) =>
        one.id === open
          ? {
              ...one,
              devices: one.devices.map((item) => (item.id === device ? { ...item, value } : item)),
            }
          : one,
      ),
    );
  const evening = () => {
    setBefore(before ? null : rooms);
    setRooms(
      before ??
        rooms.map((one) => ({
          ...one,
          devices: one.devices.map((item) => ({
            ...item,
            value: EVENING[item.kind] ?? item.value,
          })),
        })),
    );
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "room" && room && (
          <RoomPage room={room} onChange={change} onHome={() => go("home")} />
        )}
        {page === "home" && (
          <Home
            rooms={rooms}
            evening={before !== null}
            onEvening={evening}
            onOpen={(id) => {
              setOpen(id);
              go("room");
            }}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.plaster },
});
