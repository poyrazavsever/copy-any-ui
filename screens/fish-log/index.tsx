import { IBMPlexSans_500Medium } from "@expo-google-fonts/ibm-plex-sans/500Medium";
import { IBMPlexSans_700Bold } from "@expo-google-fonts/ibm-plex-sans/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { CatchPage } from "./catch";
import { addCatch, DAYS, type KindId, SAMPLE, TODAY } from "./data";
import { LakePage } from "./lake";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { YearPage } from "./year";

export type Page = "lake" | "catch" | "year";

/** A lake cut open: see who swims how deep, measure what you caught, count your year. */
export default function FishLog({ start = "lake" }: { start?: Page }) {
  const [ready] = useFonts({ IBMPlexSans_500Medium, IBMPlexSans_700Bold });
  const { page, way, go, swap, back } = usePages<Page>(["lake", "catch", "year"], start);
  const [days, setDays] = useState(DAYS);
  const [kind, setKind] = useState<KindId>(SAMPLE.kind);
  /** True right after saving: the last fish of today still has to come up. */
  const [fresh, setFresh] = useState(false);
  if (!ready) return <View style={styles.screen} />;

  const open = (to: Page) => {
    setFresh(false);
    go(to);
  };
  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "lake" && (
          <LakePage
            days={days}
            kind={kind}
            onKind={setKind}
            onNote={() => open("catch")}
            onYear={() => open("year")}
          />
        )}
        {page === "catch" && (
          <CatchPage
            kind={kind}
            onKind={setKind}
            onBack={back}
            onSave={(made) => {
              setDays(addCatch(days, TODAY.on, made));
              setFresh(true);
              swap("year");
            }}
          />
        )}
        {page === "year" && (
          <YearPage days={days} fresh={fresh} onBack={back} onNote={() => open("catch")} />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
