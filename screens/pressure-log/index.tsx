import { IBMPlexSans_400Regular } from "@expo-google-fonts/ibm-plex-sans/400Regular";
import { IBMPlexSans_500Medium } from "@expo-google-fonts/ibm-plex-sans/500Medium";
import { IBMPlexSans_600SemiBold } from "@expo-google-fonts/ibm-plex-sans/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BAND, NEXT, READINGS } from "./data";
import { Doctor } from "./doctor";
import { Measure } from "./measure";
import { Month } from "./month";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";

export type Page = "measure" | "month" | "doctor";

/** Turn in a reading, see the month as strokes, and take tidy averages to the doctor. */
export default function PressureLog({ start = "measure" }: { start?: Page }) {
  const [ready] = useFonts({
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
    IBMPlexSans_600SemiBold,
  });
  const { page, way, go, back } = usePages<Page>("measure", start);
  const [readings, setReadings] = useState(READINGS);
  const [draft, setDraft] = useState(NEXT);
  const [band, setBand] = useState(BAND);
  const [note, setNote] = useState("New tablets since 6 May, one each morning.");

  return (
    <GestureHandlerRootView style={styles.screen}>
      {ready && (
        <PageTurn key={page} way={way}>
          {page === "measure" && (
            <Measure
              draft={draft}
              onChange={setDraft}
              onMonth={() => go("month")}
              onSave={() => {
                setReadings([...readings, draft]);
                go("month");
              }}
            />
          )}
          {page === "month" && (
            <Month
              readings={readings}
              band={band}
              onBand={setBand}
              onDoctor={() => go("doctor")}
              onBack={back}
            />
          )}
          {page === "doctor" && (
            <Doctor readings={readings} note={note} onNote={setNote} onBack={back} />
          )}
        </PageTurn>
      )}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
