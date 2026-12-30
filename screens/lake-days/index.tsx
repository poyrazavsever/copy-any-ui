import { Figtree_400Regular } from "@expo-google-fonts/figtree/400Regular";
import { Figtree_500Medium } from "@expo-google-fonts/figtree/500Medium";
import { Figtree_600SemiBold } from "@expo-google-fonts/figtree/600SemiBold";
import { Newsreader_500Medium } from "@expo-google-fonts/newsreader/500Medium";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { ITEMS, START, WALKS } from "./data";
import { Pack } from "./pack";
import { PageTurn, usePages } from "./pages";
import { PlacePage } from "./place";
import { colors } from "./theme";
import { Welcome } from "./welcome";

export type Page = "welcome" | "place" | "pack";

/** A few days by a lake: the place, a walk, and what goes in the bag for it. */
export default function LakeDays({ start = "welcome" }: { start?: Page }) {
  const [ready] = useFonts({
    Figtree_400Regular,
    Figtree_500Medium,
    Figtree_600SemiBold,
    Newsreader_500Medium,
  });
  const { page, way, go, back } = usePages<Page>("welcome", start);
  const [walk, setWalk] = useState(START.walk);
  const [packed, setPacked] = useState(START.packed);

  if (!ready) return <View style={styles.screen} />;

  // The walk you choose puts its own thing on the list.
  const extra = WALKS.find((one) => one.id === walk)?.extra;
  const items = extra ? [...ITEMS, extra] : ITEMS;
  const tick = (id: string) =>
    setPacked(packed.includes(id) ? packed.filter((one) => one !== id) : [...packed, id]);

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "welcome" && <Welcome onOpen={go} />}
        {page === "place" && (
          <PlacePage walk={walk} onWalk={setWalk} onPack={() => go("pack")} onBack={back} />
        )}
        {page === "pack" && <Pack items={items} packed={packed} onTick={tick} onBack={back} />}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.forest },
});
