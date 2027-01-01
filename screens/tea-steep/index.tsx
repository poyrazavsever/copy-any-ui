import { AlbertSans_300Light } from "@expo-google-fonts/albert-sans/300Light";
import { AlbertSans_400Regular } from "@expo-google-fonts/albert-sans/400Regular";
import { AlbertSans_500Medium } from "@expo-google-fonts/albert-sans/500Medium";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Cup } from "./cup";
import { find, HALFWAY, type Liking, nextFirst, TEA, TEAS } from "./data";
import { PageTurn, usePages } from "./pages";
import { Shelf } from "./shelf";
import { Steep } from "./steep";
import { colors } from "./theme";

export type Page = "shelf" | "steep" | "cup";

/** Pick a tin, watch the water take its colour, and use the same leaves again. */
export default function TeaSteep({ start = "shelf" }: { start?: Page }) {
  const [ready] = useFonts({ AlbertSans_300Light, AlbertSans_400Regular, AlbertSans_500Medium });
  const { page, way, go } = usePages<Page>("shelf", start);
  const [teas, setTeas] = useState(TEAS);
  const [id, setId] = useState(TEA);
  const [used, setUsed] = useState(start === "cup" ? 1 : 0);
  const [liking, setLiking] = useState<Liking>(0);
  const tea = find(teas, id);
  if (!ready || !tea) return <View style={styles.screen} />;

  const change = (next: Partial<typeof tea>) =>
    setTeas((all) => all.map((one) => (one.id === id ? { ...one, ...next } : one)));

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "shelf" && (
          <Shelf
            teas={teas}
            onPick={(next) => {
              setId(next);
              setUsed(0);
              setLiking(0);
              go("steep");
            }}
          />
        )}
        {page === "steep" && (
          <Steep
            tea={tea}
            draw={used}
            from={start === "steep" && way === 0 ? HALFWAY : 0}
            // Only fresh leaves come out of the tin.
            onStart={() => used === 0 && change({ left: Math.max(0, tea.left - tea.dose) })}
            onStop={() => {
              setUsed(used + 1);
              go("cup", true);
            }}
            onBack={() => go(used > 0 ? "cup" : "shelf", used > 0)}
          />
        )}
        {page === "cup" && (
          <Cup
            tea={tea}
            used={used}
            liking={liking}
            onLiking={setLiking}
            onAgain={() => go("steep", true)}
            onShelf={() => {
              change({ draws: [nextFirst(tea, liking), ...tea.draws.slice(1)] });
              go("shelf");
            }}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
