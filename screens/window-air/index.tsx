import { Fredoka_400Regular } from "@expo-google-fonts/fredoka/400Regular";
import { Fredoka_500Medium } from "@expo-google-fonts/fredoka/500Medium";
import { useFonts } from "expo-font";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { later } from "./air";
import { FIRST, NOW, ROOMS } from "./data";
import { DayPage } from "./day";
import { HousePage } from "./house";
import { PageTurn, Sill, useTabs } from "./parts";
import { RoomPage } from "./room";
import { colors } from "./theme";

export type Page = "room" | "day" | "house";

/** In this sample a second stands for a minute, so you can watch the air change. */
const STEP = 0.25;

/** Slide the window open, watch the air get better, and hear when to shut it. */
export default function WindowAir({ start = "room" }: { start?: Page }) {
  const [ready] = useFonts({ Fredoka_400Regular, Fredoka_500Medium });
  const { page, way, go } = useTabs(start || "room");
  const [{ rooms, now }, setHouse] = useState({ rooms: ROOMS, now: NOW });
  const [id, setId] = useState(FIRST);
  const room = rooms.find((one) => one.id === id);

  // Time only runs while a window is open. Sensors would send these readings.
  const airing = rooms.some((one) => one.open > 0);
  useEffect(() => {
    if (!airing) return;
    const timer = setInterval(
      () =>
        setHouse((house) => {
          const next = Math.min(house.now + STEP, 24 * 60);
          if (next === house.now) return house;
          return { now: next, rooms: house.rooms.map((one) => later(one, STEP, next)) };
        }),
      STEP * 1000,
    );
    return () => clearInterval(timer);
  }, [airing]);

  if (!ready || !room) return <View style={styles.screen} />;

  const setOpen = (which: string, open: number) =>
    setHouse((house) => ({
      ...house,
      rooms: house.rooms.map((one) => (one.id === which ? { ...one, open } : one)),
    }));

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "room" && (
          <RoomPage key={id} room={room} now={now} onOpen={(open) => setOpen(id, open)} />
        )}
        {page === "day" && <DayPage key={id} room={room} now={now} />}
        {page === "house" && (
          <HousePage
            rooms={rooms}
            onRoom={(next, open) => {
              setId(next);
              if (open) setOpen(next, 1);
              go("room");
            }}
          />
        )}
      </PageTurn>
      <Sill page={page} onPage={go} />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.wall },
});
