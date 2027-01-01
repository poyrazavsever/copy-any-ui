import { HankenGrotesk_500Medium } from "@expo-google-fonts/hanken-grotesk/500Medium";
import { HankenGrotesk_700Bold } from "@expo-google-fonts/hanken-grotesk/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Cook } from "./cook";
import { KEEPS, THINGS, type Thing, TO_BUY } from "./data";
import { Kitchen } from "./kitchen";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { ThingPage } from "./thing";

export type Page = "kitchen" | "thing" | "cook";

/** What is in the kitchen, what has to go first, and what to cook from it. */
export default function PantryList({ start = "kitchen" }: { start?: Page }) {
  const [ready] = useFonts({ HankenGrotesk_500Medium, HankenGrotesk_700Bold });
  // Both other pages open from the kitchen, so only the kitchen lies behind them.
  const { page, way, go } = usePages<Page>(
    start === "cook" ? ["kitchen", "cook", "thing"] : ["kitchen", "thing", "cook"],
    start,
  );
  const [things, setThings] = useState(THINGS);
  const [open, setOpen] = useState(THINGS[0]?.id);
  const [list, setList] = useState(TO_BUY);

  const thing = things.find((one) => one.id === open) ?? things[0];
  if (!ready) return <View style={styles.screen} />;
  const change = (to: Partial<Thing>) =>
    setThings(things.map((one) => (one.id === thing?.id ? { ...one, ...to } : one)));

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "kitchen" && (
          <Kitchen
            things={things}
            onOpen={(id) => {
              setOpen(id);
              go("thing");
            }}
            onCook={() => go("cook")}
          />
        )}
        {page === "thing" && thing && (
          <ThingPage
            thing={thing}
            onLeft={(left) => change({ left })}
            onMove={(shelf) => {
              const was = THINGS.find((one) => one.id === thing.id);
              change({ shelf, days: was?.shelf === shelf ? was.days : KEEPS[shelf] });
            }}
            onGone={() => {
              setThings(things.filter((one) => one.id !== thing.id));
              go("kitchen");
            }}
            onBack={() => go("kitchen")}
          />
        )}
        {page === "cook" && (
          <Cook things={things} list={list} onList={setList} onBack={() => go("kitchen")} />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.cold },
});
