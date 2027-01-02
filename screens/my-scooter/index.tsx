import { Onest_500Medium } from "@expo-google-fonts/onest/500Medium";
import { Onest_700Bold } from "@expo-google-fonts/onest/700Bold";
import { Onest_800ExtraBold } from "@expo-google-fonts/onest/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Care } from "./care";
import { type JobId, SCOOTER } from "./data";
import { Lock } from "./lock";
import { PageTurn, usePages } from "./pages";
import { Ride } from "./ride";
import { colors } from "./theme";

export type Page = "ride" | "lock" | "care";

const BACKGROUND = { ride: colors.cobalt, lock: colors.night, care: colors.white };

/** Your own scooter: how far it still goes, a lock that folds it, and what it needs next. */
export default function MyScooter({ start = "ride" }: { start?: Page }) {
  const [ready] = useFonts({ Onest_500Medium, Onest_700Bold, Onest_800ExtraBold });
  const { page, way, go, back } = usePages<Page>("ride", start);
  const [mode, setMode] = useState(SCOOTER.mode);
  const [rider, setRider] = useState(SCOOTER.rider);
  const [locked, setLocked] = useState(false);
  const [alarm, setAlarm] = useState(true);
  const [done, setDone] = useState<JobId[]>([]);

  const toggle = (id: JobId) =>
    setDone((now) => (now.includes(id) ? now.filter((one) => one !== id) : [...now, id]));

  return (
    <GestureHandlerRootView style={[styles.screen, { backgroundColor: BACKGROUND[page] }]}>
      {ready && (
        <PageTurn key={page} way={way}>
          {page === "ride" && (
            <Ride
              mode={mode}
              rider={rider}
              locked={locked}
              done={done}
              onMode={setMode}
              onRider={setRider}
              onLock={() => go("lock")}
              onCare={() => go("care")}
            />
          )}
          {page === "lock" && (
            <Lock
              locked={locked}
              alarm={alarm}
              onLocked={setLocked}
              onAlarm={setAlarm}
              onBack={back}
            />
          )}
          {page === "care" && <Care done={done} onToggle={toggle} onBack={back} />}
        </PageTurn>
      )}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, overflow: "hidden" } });
