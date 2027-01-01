import { HankenGrotesk_500Medium } from "@expo-google-fonts/hanken-grotesk/500Medium";
import { HankenGrotesk_600SemiBold } from "@expo-google-fonts/hanken-grotesk/600SemiBold";
import { YoungSerif_400Regular } from "@expo-google-fonts/young-serif/400Regular";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { LOGS, type Log, TODAY } from "./data";
import { LogPage } from "./log";
import { Months } from "./months";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Today } from "./today";

export type Page = "today" | "log" | "months";

/** Cycle diary: an arc of days to slide along, one day to write down, the last six cycles. */
export default function CycleDays({ start = "today" }: { start?: Page }) {
  const [ready] = useFonts({
    HankenGrotesk_500Medium,
    HankenGrotesk_600SemiBold,
    YoungSerif_400Regular,
  });
  const { page, way, go, back } = usePages<Page>("today", start);
  const [logs, setLogs] = useState(LOGS);
  const [day, setDay] = useState(TODAY);
  const keep = (log: Log) => setLogs({ ...logs, [day]: log });

  return (
    <GestureHandlerRootView style={styles.screen}>
      {ready && (
        <PageTurn key={page} way={way}>
          {page === "today" && (
            <Today logs={logs} day={day} onDay={setDay} onLog={keep} onOpen={go} />
          )}
          {page === "log" && (
            <LogPage
              day={day}
              first={logs[day] ?? {}}
              onSave={(log) => {
                keep(log);
                back();
              }}
              onBack={back}
            />
          )}
          {page === "months" && <Months onBack={back} />}
        </PageTurn>
      )}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.cream },
});
