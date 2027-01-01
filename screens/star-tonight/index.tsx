import { AlbertSans_300Light } from "@expo-google-fonts/albert-sans/300Light";
import { AlbertSans_400Regular } from "@expo-google-fonts/albert-sans/400Regular";
import { AlbertSans_500Medium } from "@expo-google-fonts/albert-sans/500Medium";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { FindPage } from "./find";
import { NightPage } from "./night";
import { PageTurn, usePages } from "./pages";
import { NIGHT } from "./sky";
import { SkyPage } from "./sky-page";
import { Tabs } from "./tabs";
import { LOOKS, Look } from "./theme";

export type Page = "sky" | "find" | "night";

/** The stars over your head tonight: turn the map, find your way from star to star, see when it is clear. */
export default function StarTonight({ start = "sky" }: { start?: Page }) {
  const [ready] = useFonts({ AlbertSans_300Light, AlbertSans_400Regular, AlbertSans_500Medium });
  const { page, way, go } = usePages<Page>(["sky", "find", "night"], start);
  const [minute, setMinute] = useState(NIGHT.start);
  const [figure, setFigure] = useState("orion");
  const [red, setRed] = useState(false);
  const look = red ? LOOKS.red : LOOKS.night;
  const ground = [styles.screen, { backgroundColor: look.ground }];
  if (!ready) return <View style={ground} />;

  return (
    <Look.Provider value={look}>
      <GestureHandlerRootView style={ground}>
        <PageTurn key={page} way={way}>
          {page === "sky" && (
            <SkyPage minute={minute} onMinute={setMinute} figure={figure} onFigure={setFigure} />
          )}
          {page === "find" && <FindPage minute={minute} first={start === "find" ? 2 : 0} />}
          {page === "night" && (
            <NightPage minute={minute} onMinute={setMinute} red={red} onRed={setRed} />
          )}
        </PageTurn>
        <Tabs page={page} onPage={go} />
      </GestureHandlerRootView>
    </Look.Provider>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, overflow: "hidden" } });
