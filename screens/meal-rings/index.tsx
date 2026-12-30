import { Figtree_500Medium } from "@expo-google-fonts/figtree/500Medium";
import { Figtree_700Bold } from "@expo-google-fonts/figtree/700Bold";
import { Figtree_800ExtraBold } from "@expo-google-fonts/figtree/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { FIRST, MEALS, PORTIONS } from "./data";
import { MealPage } from "./meal";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Today } from "./today";

export type Page = "today" | "meal";

/** The day's meals in one ring: swipe the plates, open one and set how much you had. */
export default function MealRings({ start = "today" }: { start?: Page }) {
  const [ready] = useFonts({ Figtree_500Medium, Figtree_700Bold, Figtree_800ExtraBold });
  const { page, way, go } = usePages<Page>("today", start);
  const [picked, setPicked] = useState(FIRST);
  const [portions, setPortions] = useState(PORTIONS);

  if (!ready) return <View style={styles.screen} />;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "today" ? (
          <Today picked={picked} portions={portions} onPick={setPicked} onOpen={() => go("meal")} />
        ) : (
          <MealPage
            meal={MEALS[picked]}
            portions={portions[picked]}
            onSave={(next) => {
              setPortions(portions.map((one, index) => (index === picked ? next : one)));
              go("today");
            }}
            onBack={() => go("today")}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.cream },
});
