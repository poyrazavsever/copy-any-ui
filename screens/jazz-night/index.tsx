import { AlbertSans_500Medium } from "@expo-google-fonts/albert-sans/500Medium";
import { AlbertSans_700Bold } from "@expo-google-fonts/albert-sans/700Bold";
import { BigShoulders_800ExtraBold } from "@expo-google-fonts/big-shoulders/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ArtistPage } from "./artist";
import { FIRST, RECORDS } from "./data";
import { PageTurn, usePages } from "./pages";
import { Player } from "./player";
import { Shelf } from "./shelf";
import { colors } from "./theme";
import { useSong } from "./use-song";

export type Page = "shelf" | "player" | "artist";

const PATHS: Record<Page, Page[]> = {
  shelf: ["shelf"],
  player: ["shelf", "player"],
  artist: ["shelf", "player", "artist"],
};
const NOTHING: { seconds: number }[] = [];

/** A jazz collection: records on a shelf, a player with a wave to pull, and the man on bass. */
export default function JazzNight({ start = "shelf" }: { start?: Page }) {
  const [ready] = useFonts({ BigShoulders_800ExtraBold, AlbertSans_500Medium, AlbertSans_700Bold });
  const { page, way, go } = usePages<Page>(PATHS[start] ?? PATHS.shelf);
  /** The record in the middle of the shelf, and the one that is on. */
  const [shown, setShown] = useState(FIRST.record);
  const [playing, setPlaying] = useState(FIRST.record);
  const [following, setFollowing] = useState(false);
  const record = RECORDS[playing];
  const song = useSong(record?.tracks ?? NOTHING, FIRST.now);

  if (!ready || !record) return <View style={styles.screen} />;

  const play = (index: number, track: number) => {
    // The song that is already on just goes on.
    if (index !== playing || track !== song.track) {
      setPlaying(index);
      song.open(track);
    }
    setShown(index);
    go("player");
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "shelf" && (
          <Shelf
            shown={shown}
            playing={playing}
            song={song}
            onShow={setShown}
            onPlay={play}
            onPlayer={() => go("player")}
          />
        )}
        {page === "player" && (
          <Player
            record={record}
            song={song}
            onArtist={() => go("artist")}
            onBack={() => go("shelf")}
          />
        )}
        {page === "artist" && (
          <ArtistPage
            following={following}
            onFollow={() => setFollowing(!following)}
            onRecord={(index) => play(index, index === playing ? song.track : 0)}
            onBack={() => go("player")}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.oxblood },
});
