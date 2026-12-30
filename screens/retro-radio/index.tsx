import { DMSans_500Medium } from "@expo-google-fonts/dm-sans/500Medium";
import { DMSans_700Bold } from "@expo-google-fonts/dm-sans/700Bold";
import { YoungSerif_400Regular } from "@expo-google-fonts/young-serif/400Regular";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Album } from "./album";
import { FIRST, STATIONS } from "./data";
import { PageTurn, usePages } from "./pages";
import { Radio } from "./radio";
import { colors } from "./theme";
import { useSong } from "./use-song";

export type Page = "radio" | "album";

const NOTHING: { seconds: number }[] = [];

/** A seventies radio: drag the dial between four stations and look at the record that is on. */
export default function RetroRadio({ start = "radio" }: { start?: Page }) {
  const [ready] = useFonts({ YoungSerif_400Regular, DMSans_500Medium, DMSans_700Bold });
  const { page, way, go } = usePages<Page>("radio", start);
  const [index, setIndex] = useState(FIRST);
  const station = STATIONS[index];
  const song = useSong(station?.record.tracks ?? NOTHING, {
    track: station?.on.track ?? 0,
    at: station?.on.at ?? 0,
    playing: true,
  });
  const ground = { backgroundColor: page === "album" ? colors.cream : colors.brown };

  if (!ready || !station) return <View style={[styles.screen, ground]} />;

  const tune = (to: number) => {
    const next = STATIONS[to];
    if (!next || to === index) return;
    setIndex(to);
    song.open(next.on.track, next.on.at);
  };

  return (
    <GestureHandlerRootView style={[styles.screen, ground]}>
      <PageTurn key={page} way={way}>
        {page === "radio" && (
          <Radio index={index} song={song} onTune={tune} onSleeve={() => go("album")} />
        )}
        {page === "album" && <Album station={station} song={song} onBack={() => go("radio")} />}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, overflow: "hidden" } });
