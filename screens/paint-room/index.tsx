import { Outfit_400Regular } from "@expo-google-fonts/outfit/400Regular";
import { Outfit_500Medium } from "@expo-google-fonts/outfit/500Medium";
import { Outfit_600SemiBold } from "@expo-google-fonts/outfit/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { PAIRS, type Pair, paint, ROOM } from "./data";
import { PageTurn, usePages } from "./pages";
import { PairPage } from "./pair";
import { Room } from "./room";
import { colors } from "./theme";
import { Tins } from "./tins";

export type Page = "room" | "pair" | "tins";

/** Try a wall colour in three lights, give it woodwork and a ceiling, and leave with the right tins. */
export default function PaintRoom({ start = "room" }: { start?: Page }) {
  const [ready] = useFonts({ Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold });
  const { page, way, go, back } = usePages<Page>("room", start);
  const [wallId, setWallId] = useState("rhubarb");
  const [light, setLight] = useState(1);
  const [pairAt, setPairAt] = useState(1);
  const [measures, setMeasures] = useState(ROOM);
  if (!ready) return <View style={styles.screen} />;

  const wall = paint(wallId);
  const pairs = PAIRS[wallId] ?? [];
  const pair: Pair = pairs[pairAt] ?? { name: "Quiet", wood: "chalk", ceiling: "chalk" };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "room" && (
          <Room
            wall={wall}
            cushion={paint(pair.wood).hex}
            light={light}
            onWall={setWallId}
            onLight={setLight}
            onPair={() => go("pair")}
            onTins={() => go("tins")}
          />
        )}
        {page === "pair" && (
          <PairPage
            wall={wall}
            pairs={pairs}
            at={pairAt}
            onPick={setPairAt}
            onTins={() => go("tins")}
            onBack={back}
          />
        )}
        {page === "tins" && (
          <Tins
            wall={wall}
            wood={paint(pair.wood)}
            ceiling={paint(pair.ceiling)}
            measures={measures}
            onMeasures={setMeasures}
            onBack={back}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.floor },
});
