import { Outfit_400Regular } from "@expo-google-fonts/outfit/400Regular";
import { Outfit_500Medium } from "@expo-google-fonts/outfit/500Medium";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BEFORE, DRUNK, GOAL, TIMES, TODAY } from "./data";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Times } from "./times";
import { Today } from "./today";
import { Week } from "./week";

export type Page = "today" | "times" | "week";

/** Water reminder: the page fills like a glass, the day has times, the week is seven glasses. */
export default function WaterDay({ start = "today" }: { start?: Page }) {
  const [ready] = useFonts({ Outfit_400Regular, Outfit_500Medium });
  const { page, way, go, back } = usePages<Page>("today", start);
  const [ml, setMl] = useState(DRUNK);
  const [goal, setGoal] = useState(GOAL);
  const [times, setTimes] = useState(TIMES);
  const [on, setOn] = useState(true);

  return (
    <GestureHandlerRootView style={styles.screen}>
      {ready && (
        <PageTurn key={page} way={way}>
          {page === "today" && <Today ml={ml} goal={goal} onChange={setMl} onOpen={go} />}
          {page === "times" && (
            <Times times={times} on={on} onTimes={setTimes} onOn={setOn} onBack={back} />
          )}
          {page === "week" && (
            <Week
              days={[...BEFORE, { name: TODAY, ml }]}
              goal={goal}
              onGoal={setGoal}
              onBack={back}
            />
          )}
        </PageTurn>
      )}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.chalk },
});
