import { Sora_400Regular } from "@expo-google-fonts/sora/400Regular";
import { Sora_600SemiBold } from "@expo-google-fonts/sora/600SemiBold";
import { Sora_700Bold } from "@expo-google-fonts/sora/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { FIRST, NEAR_DOCKS, RIDDEN, station } from "./data";
import { End } from "./end";
import { Near } from "./near";
import { PageTurn, usePages } from "./pages";
import { Ride } from "./ride";
import { colors } from "./theme";

export type Page = "near" | "ride" | "end";

/** Find a bike, ride with the price in sight, and lock it with a slide. */
export default function BikeShare({ start = "near" }: { start?: Page }) {
  const [ready] = useFonts({ Sora_400Regular, Sora_600SemiBold, Sora_700Bold });
  const { page, way, go, back } = usePages<Page>(["near", "ride", "end"], start);
  const [from, setFrom] = useState(FIRST);
  const [dock, setDock] = useState(NEAR_DOCKS[0]?.id ?? FIRST);
  const [minutes, setMinutes] = useState(RIDDEN);

  const open = station(from);
  if (!ready || !open) return <View style={styles.screen} />;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "near" && (
          <Near
            open={open}
            onOpen={setFrom}
            onUnlock={() => {
              setMinutes(0);
              go("ride");
            }}
          />
        )}
        {page === "ride" && (
          <Ride
            minutes={minutes}
            dock={dock}
            onMinutes={setMinutes}
            onDock={setDock}
            onEnd={() => go("end")}
          />
        )}
        {page === "end" && (
          <End
            minutes={minutes}
            from={open.name}
            to={station(dock)?.name ?? ""}
            onBack={back}
            onDone={() => go("near")}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.night },
});
