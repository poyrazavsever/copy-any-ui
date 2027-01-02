import { Figtree_400Regular } from "@expo-google-fonts/figtree/400Regular";
import { Figtree_600SemiBold } from "@expo-google-fonts/figtree/600SemiBold";
import { Newsreader_200ExtraLight } from "@expo-google-fonts/newsreader/200ExtraLight";
import { Newsreader_300Light } from "@expo-google-fonts/newsreader/300Light";
import { Newsreader_500Medium } from "@expo-google-fonts/newsreader/500Medium";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { BottlePage } from "./bottle";
import { isReady, placesLeft, wineAt } from "./cellar";
import { PULLED, RACK } from "./data";
import { DISHES } from "./dishes";
import { PageTurn, usePages } from "./pages";
import { Rack } from "./rack";
import { colors } from "./theme";
import { Tonight } from "./tonight";

export type Page = "rack" | "bottle" | "tonight";

/** Your own wines at home: the rack, one bottle up close, and what suits dinner. */
export default function WineCellar({ start = "rack" }: { start?: Page }) {
  const [ready] = useFonts({
    Newsreader_200ExtraLight,
    Newsreader_300Light,
    Newsreader_500Medium,
    Figtree_400Regular,
    Figtree_600SemiBold,
  });
  const { page, way, go } = usePages<Page>("rack", start);
  const [slot, setSlot] = useState(PULLED);
  const [opened, setOpened] = useState<number[]>([]);
  const [dish, setDish] = useState(0);
  const [chosen, setChosen] = useState("");

  if (!ready) return <View style={styles.screen} />;

  const left = placesLeft(opened);
  const placeOf = (wine?: string) => left.find((place) => RACK[place] === wine);
  // An opened bottle can't be pulled out again: take its neighbour, or whatever is left.
  const pulled = left.includes(slot) ? slot : (placeOf(RACK[slot]) ?? left[0] ?? slot);
  const wine = wineAt(slot);

  const matches = (DISHES[dish]?.fits ?? [])
    .flatMap(({ wine: id, why }) => {
      const one = wineAt(placeOf(id) ?? -1);
      return one && isReady(one) ? [{ wine: one, why }] : [];
    })
    .slice(0, 3);

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "rack" && (
          <Rack
            slot={pulled}
            opened={opened}
            onPick={setSlot}
            onOpen={() => {
              setSlot(pulled);
              go("bottle");
            }}
            onTonight={() => go("tonight")}
            onRefill={() => setOpened([])}
          />
        )}
        {page === "bottle" && wine && (
          <BottlePage
            wine={wine}
            same={left.filter((place) => RACK[place] === wine.id).length}
            open={opened.includes(slot)}
            onToggle={() =>
              setOpened(
                opened.includes(slot) ? opened.filter((one) => one !== slot) : [...opened, slot],
              )
            }
            onBack={() => go("rack")}
          />
        )}
        {page === "tonight" && (
          <Tonight
            dish={dish}
            matches={matches}
            chosen={chosen}
            onDish={(next) => {
              setDish(next);
              setChosen("");
            }}
            onChoose={setChosen}
            onSee={(id) => {
              setSlot(placeOf(id) ?? slot);
              go("bottle");
            }}
            onBack={() => go("rack")}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
