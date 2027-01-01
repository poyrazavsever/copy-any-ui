import { Geist_400Regular } from "@expo-google-fonts/geist/400Regular";
import { Geist_600SemiBold } from "@expo-google-fonts/geist/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { OPEN, PICKED, SPREADS } from "./data";
import { PageTurn, usePages } from "./pages";
import { SharePage } from "./share";
import { colors } from "./theme";
import { Trip } from "./trip";
import { Years } from "./years";

export type Page = "years" | "trip" | "share";

/** A family album: all photos by month, the album page by page, and sending or printing some. */
export default function PhotoAlbum({ start = "years" }: { start?: Page }) {
  const [ready] = useFonts({ Geist_400Regular, Geist_600SemiBold });
  const { page, way, go, back } = usePages<Page>("years", start);
  const [spread, setSpread] = useState(OPEN);
  const [lines, setLines] = useState(SPREADS.map(({ line }) => line));
  const [picked, setPicked] = useState(PICKED);

  if (!ready) return <View style={styles.screen} />;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "years" && (
          <Years
            onOpen={(next) => {
              setSpread(next);
              go("trip");
            }}
            onShare={() => go("share")}
          />
        )}
        {page === "trip" && (
          <Trip
            spread={spread}
            lines={lines}
            onSpread={setSpread}
            onLine={(at, line) => setLines(lines.map((old, i) => (i === at ? line : old)))}
            onShare={(photos) => {
              setPicked(photos);
              go("share");
            }}
            onBack={back}
          />
        )}
        {page === "share" && <SharePage picked={picked} onPick={setPicked} onBack={back} />}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.page },
});
