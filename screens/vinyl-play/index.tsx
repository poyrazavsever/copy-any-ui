import { Figtree_500Medium } from "@expo-google-fonts/figtree/500Medium";
import { Figtree_600SemiBold } from "@expo-google-fonts/figtree/600SemiBold";
import { Newsreader_500Medium } from "@expo-google-fonts/newsreader/500Medium";
import { useFonts } from "expo-font";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { FIRST, TRACKS } from "./data";
import { Lyrics } from "./lyrics";
import { PageTurn, usePages } from "./pages";
import { Player } from "./player";
import { colors } from "./theme";
import { useSong } from "./use-song";

export type Page = "player" | "lyrics";

/** A record player: turn the blue record to move through the song, or read along. */
export default function VinylPlay({ start = "player" }: { start?: Page }) {
  const [ready] = useFonts({ Newsreader_500Medium, Figtree_500Medium, Figtree_600SemiBold });
  const { page, way, go } = usePages<Page>("player", start);
  const song = useSong(TRACKS, FIRST);
  const ground = { backgroundColor: page === "lyrics" ? colors.night : colors.paper };

  if (!ready) return <View style={[styles.screen, ground]} />;

  return (
    <GestureHandlerRootView style={[styles.screen, ground]}>
      <PageTurn key={page} way={way}>
        {page === "player" && <Player song={song} onLyrics={() => go("lyrics")} />}
        {page === "lyrics" && <Lyrics song={song} onBack={() => go("player")} />}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, overflow: "hidden" } });
