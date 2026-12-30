import { BricolageGrotesque_500Medium } from "@expo-google-fonts/bricolage-grotesque/500Medium";
import { BricolageGrotesque_700Bold } from "@expo-google-fonts/bricolage-grotesque/700Bold";
import { useFonts } from "expo-font";
import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { mixOf, PICKED, SAMPLE_MIX } from "./data";
import { Mix } from "./mix";
import { PageTurn, usePages } from "./pages";
import { Pick } from "./pick";
import { colors } from "./theme";
import { useSong } from "./use-song";

export type Page = "pick" | "mix";

/** Pick three artists, watch them line up, and play the mix made from their songs. */
export default function ArtistPick({ start = "pick" }: { start?: Page }) {
  const [ready] = useFonts({ BricolageGrotesque_500Medium, BricolageGrotesque_700Bold });
  const { page, way, go } = usePages<Page>("pick", start);
  const made = start === "mix";
  const [picked, setPicked] = useState(made ? SAMPLE_MIX : PICKED);
  /** The three the current mix was made from. */
  const [mix, setMix] = useState<string[]>(made ? SAMPLE_MIX : []);
  const tracks = useMemo(() => mixOf(mix), [mix]);
  const song = useSong(tracks, { track: 0, at: made ? 58 : 0, playing: made });
  const same = mix.length > 0 && picked.every((id) => mix.includes(id));

  if (!ready) return <View style={styles.screen} />;

  const play = () => {
    // The same three again: the music just goes on.
    if (!same) {
      setMix(picked);
      song.open(0);
    }
    go("mix");
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "pick" && <Pick picked={picked} same={same} onPick={setPicked} onDone={play} />}
        {page === "mix" && <Mix tracks={tracks} song={song} onBack={() => go("pick")} />}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.mist },
});
