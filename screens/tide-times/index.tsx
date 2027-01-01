import { Lexend_400Regular } from "@expo-google-fonts/lexend/400Regular";
import { Lexend_500Medium } from "@expo-google-fonts/lexend/500Medium";
import { Lexend_600SemiBold } from "@expo-google-fonts/lexend/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { PLACE } from "./data";
import { NowPage } from "./now";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { WalkPage } from "./walk";
import { WeekPage } from "./week";

export type Page = "now" | "week" | "walk";

/** When the sand path to the island is dry, this hour and this week, and when to be back. */
export default function TideTimes({ start = "now" }: { start?: Page }) {
  const [ready] = useFonts({ Lexend_400Regular, Lexend_500Medium, Lexend_600SemiBold });
  const { page, way, go, back } = usePages<Page>(["now", "week", "walk"], start);
  /** The day you look at in the week and plan the walk for. */
  const [day, setDay] = useState(PLACE.today);
  /** Minutes you want in hand before the water is back. */
  const [spare, setSpare] = useState(30);
  if (!ready) return <View style={styles.screen} />;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "now" && (
          <NowPage
            onWeek={() => go("week")}
            onWalk={() => {
              setDay(PLACE.today);
              go("walk");
            }}
          />
        )}
        {page === "week" && (
          <WeekPage day={day} onDay={setDay} onWalk={() => go("walk")} onBack={back} />
        )}
        {page === "walk" && <WalkPage day={day} spare={spare} onSpare={setSpare} onBack={back} />}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.air },
});
