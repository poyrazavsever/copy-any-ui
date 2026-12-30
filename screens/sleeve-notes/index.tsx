import { Epilogue_400Regular } from "@expo-google-fonts/epilogue/400Regular";
import { Epilogue_500Medium } from "@expo-google-fonts/epilogue/500Medium";
import { Epilogue_700Bold } from "@expo-google-fonts/epilogue/700Bold";
import { useFonts } from "expo-font";
import { type ComponentRef, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AlbumPage, type Box } from "./album";
import { albumOf, FIRST, KEPT } from "./data";
import { Hub } from "./hub";
import { MiniPlayer } from "./mini-player";
import { colors } from "./theme";
import { useSong } from "./use-song";

export type Page = "hub" | "album";

const NOTHING: { seconds: number }[] = [];

/** Albums and the stories behind them. A sleeve grows out of the hub into its own page. */
export default function SleeveNotes({ start = "hub" }: { start?: Page }) {
  const [ready] = useFonts({ Epilogue_400Regular, Epilogue_500Medium, Epilogue_700Bold });
  const [open, setOpen] = useState(start === "album" ? FIRST.album : null);
  /** Where the tapped sleeve stood; without it the page just fades in. */
  const [from, setFrom] = useState<Box | null>(null);
  const [playing, setPlaying] = useState(FIRST.album);
  const [kept, setKept] = useState(KEPT);
  const song = useSong(albumOf(playing)?.tracks ?? NOTHING, FIRST.now);
  const root = useRef<ComponentRef<typeof View>>(null);

  const shown = open ? albumOf(open) : undefined;
  const on = albumOf(playing);
  if (!ready || !on) return <View style={styles.screen} />;

  const grow = (id: string, card: ComponentRef<typeof View> | null) => {
    if (!card || !root.current) return;
    root.current.measureInWindow((left, top) => {
      card.measureInWindow((x, y, width, height) => {
        setFrom({ x: x - left, y: y - top, width, height });
        setOpen(id);
      });
    });
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <View ref={root} collapsable={false} style={styles.fill}>
        {/* The hub stays where it was, so the sleeve finds its place again. */}
        <Hub
          covered={!!shown}
          away={from ? shown?.id : undefined}
          playing={playing}
          kept={kept}
          onOpen={grow}
        />
        {shown && (
          <AlbumPage
            key={shown.id}
            album={shown}
            from={from}
            track={playing === shown.id ? song.track : undefined}
            song={song}
            kept={kept}
            onPlay={(track) => {
              setPlaying(shown.id);
              song.open(track);
            }}
            onKeep={(id) =>
              setKept(kept.includes(id) ? kept.filter((one) => one !== id) : [...kept, id])
            }
            onClosed={() => setOpen(null)}
          />
        )}
        <MiniPlayer
          album={on}
          song={song}
          onOpen={
            open === playing
              ? undefined
              : () => {
                  setFrom(null);
                  setOpen(playing);
                }
          }
        />
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.ink },
  fill: { flex: 1 },
});
