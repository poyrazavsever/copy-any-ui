import { Epilogue_400Regular } from "@expo-google-fonts/epilogue/400Regular";
import { Epilogue_500Medium } from "@expo-google-fonts/epilogue/500Medium";
import { Epilogue_600SemiBold } from "@expo-google-fonts/epilogue/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { COMFORT, LAMPS, type Lamp, type LampId } from "./data";
import { LampPage } from "./lamp";
import { PageTurn, usePages } from "./pages";
import { Rooms } from "./rooms";
import { colors } from "./theme";

export type Page = "lamp" | "rooms";

/** Lamps at home: one lamp fills the page and dims under your finger, a second page shows them all. */
export default function LampDim({ start = "lamp" }: { start?: Page }) {
  const [ready] = useFonts({ Epilogue_400Regular, Epilogue_500Medium, Epilogue_600SemiBold });
  const { page, way, go } = usePages<Page>("lamp", start);
  const [lamps, setLamps] = useState(LAMPS);
  const [open, setOpen] = useState<LampId>("bedside");
  /** Minutes until each lamp switches itself off. */
  const [after, setAfter] = useState<Partial<Record<LampId, number>>>({ bedside: 30 });

  if (!ready) return <View style={styles.screen} />;

  const change = (id: LampId, next: Partial<Lamp>) =>
    setLamps((now) => now.map((lamp) => (lamp.id === id ? { ...lamp, ...next } : lamp)));
  const lamp = lamps.find((one) => one.id === open) ?? LAMPS[0];

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "lamp" && lamp && (
          <LampPage
            lamp={lamp}
            after={after[lamp.id] ?? 0}
            onLevel={(level) =>
              change(lamp.id, level > 0 ? { level, on: true } : { level: COMFORT, on: false })
            }
            onPower={() => change(lamp.id, { on: !lamp.on })}
            onAfter={(minutes) => setAfter({ ...after, [lamp.id]: minutes })}
            onRooms={() => go("rooms")}
          />
        )}
        {page === "rooms" && (
          <Rooms
            lamps={lamps}
            onOpen={(id) => {
              setOpen(id);
              go("lamp");
            }}
            onSwitch={(id, on) => change(id, { on })}
            onAll={(on) => setLamps(lamps.map((one) => ({ ...one, on })))}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.table },
});
