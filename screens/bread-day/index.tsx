import { HankenGrotesk_500Medium } from "@expo-google-fonts/hanken-grotesk/500Medium";
import { HankenGrotesk_700Bold } from "@expo-google-fonts/hanken-grotesk/700Bold";
import { HankenGrotesk_900Black } from "@expo-google-fonts/hanken-grotesk/900Black";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Bake } from "./bake";
import { DONE, LID_OFF, START, WATER } from "./data";
import { Day } from "./day";
import { Dough } from "./dough";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";

export type Page = "day" | "dough" | "bake";

/** One sourdough from morning to evening: the day as a line, the weights, and the crust you like. */
export default function BreadDay({ start = "day" }: { start?: Page }) {
  const [ready] = useFonts({
    HankenGrotesk_500Medium,
    HankenGrotesk_700Bold,
    HankenGrotesk_900Black,
  });
  const { page, way, go, back } = usePages<Page>("day", start);
  const [from, setFrom] = useState(START);
  const [done, setDone] = useState(DONE);
  const [loaves, setLoaves] = useState(2);
  const [water, setWater] = useState(WATER.usual);
  const [lidOff, setLidOff] = useState(LID_OFF.usual);
  if (!ready) return <View style={styles.screen} />;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "day" && (
          <Day
            start={from}
            lidOff={lidOff}
            done={done}
            onStart={setFrom}
            onDone={setDone}
            onDough={() => go("dough")}
            onBake={() => go("bake")}
          />
        )}
        {page === "dough" && (
          <Dough
            loaves={loaves}
            water={water}
            onLoaves={setLoaves}
            onWater={setWater}
            onBack={back}
          />
        )}
        {page === "bake" && (
          <Bake start={from} lidOff={lidOff} onLidOff={setLidOff} onBack={back} />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.flour },
});
