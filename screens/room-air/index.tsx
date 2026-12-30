import { RedHatDisplay_500Medium } from "@expo-google-fonts/red-hat-display/500Medium";
import { RedHatDisplay_700Bold } from "@expo-google-fonts/red-hat-display/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AirPage } from "./air";
import { clampDegrees, moveUntil, partAt, ROOM } from "./data";
import { PageTurn, usePages } from "./pages";
import { SchedulePage } from "./schedule";
import { colors } from "./theme";

export type Page = "air" | "schedule";

/** Heating and cooling for one room: turn the wheel for now, stretch the day for later. */
export default function RoomAir({ start = "air" }: { start?: Page }) {
  const [ready] = useFonts({ RedHatDisplay_500Medium, RedHatDisplay_700Bold });
  const { page, way, go } = usePages<Page>("air", start);
  const [on, setOn] = useState(true);
  const [mode, setMode] = useState(ROOM.mode);
  const [day, setDay] = useState(ROOM.day);
  /** A temperature set by hand. Without one the schedule decides. */
  const [byHand, setByHand] = useState<number | null>(null);

  if (!ready) return <View style={styles.screen} />;

  const current = partAt(day, ROOM.now);
  const part = day[current] ?? ROOM.day[0];
  const next = day[(current + 1) % day.length] ?? ROOM.day[0];
  if (!part || !next) return null;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "air" && (
          <AirPage
            on={on}
            mode={mode}
            target={byHand ?? part.degrees}
            until={part.until}
            next={next}
            onPower={() => setOn(!on)}
            onMode={(to) => {
              setMode(to);
              setOn(true);
            }}
            onTarget={(degrees) => {
              setByHand(degrees);
              setOn(true);
            }}
            onSchedule={() => go("schedule")}
          />
        )}
        {page === "schedule" && (
          <SchedulePage
            day={day}
            current={current}
            onUntil={(index, to) => setDay((now) => moveUntil(now, index, to))}
            onDegrees={(index, to) => {
              const degrees = clampDegrees(to);
              setDay(day.map((one, i) => (i === index ? { ...one, degrees } : one)));
              // Changing the part we are in changes the room right away.
              if (index === current) setByHand(null);
            }}
            onBack={() => go("air")}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.paper },
});
