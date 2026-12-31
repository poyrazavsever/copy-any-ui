import { DMSerifDisplay_400Regular } from "@expo-google-fonts/dm-serif-display/400Regular";
import { Nunito_600SemiBold } from "@expo-google-fonts/nunito/600SemiBold";
import { Nunito_800ExtraBold } from "@expo-google-fonts/nunito/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Cook } from "./cook";
import { DISHES, SAMPLE } from "./data";
import { Home } from "./home";
import { PageTurn, usePages } from "./pages";
import { Recipe } from "./recipe";
import { colors } from "./theme";
import type { Timer } from "./use-timer";

export type Page = "home" | "recipe" | "cook";

/** What the cook page shows when it is opened directly. */
const HALFWAY: { step: number; timer: Timer } = {
  step: 1,
  timer: { step: 1, total: 900, left: 380, running: false },
};

/** Six dishes to swipe through, the shopping for each, and a page that cooks along with you. */
export default function RecipeBook({ start = "home" }: { start?: Page }) {
  const [ready] = useFonts({ DMSerifDisplay_400Regular, Nunito_600SemiBold, Nunito_800ExtraBold });
  const { page, way, go, back } = usePages<Page>("home", start);
  const [at, setAt] = useState(0);
  const [people, setPeople] = useState(SAMPLE.people);
  const [ticked, setTicked] = useState<Record<string, string[]>>({ salmon: SAMPLE.ticked });
  const [halfway, setHalfway] = useState(start === "cook");

  const dish = DISHES[at];
  if (!ready || !dish) return <View style={styles.screen} />;

  const mine = ticked[dish.id] ?? [];
  const tick = (name: string) =>
    setTicked({
      ...ticked,
      [dish.id]: mine.includes(name) ? mine.filter((one) => one !== name) : [...mine, name],
    });
  const leave = () => {
    setHalfway(false);
    back();
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "home" && <Home at={at} onAt={setAt} onOpen={() => go("recipe")} />}
        {page === "recipe" && (
          <Recipe
            dish={dish}
            people={people}
            ticked={mine}
            onPeople={setPeople}
            onTick={tick}
            onCook={() => go("cook")}
            onBack={() => go("home")}
          />
        )}
        {page === "cook" && (
          <Cook
            dish={dish}
            {...(halfway ? HALFWAY : {})}
            onClose={leave}
            onDone={() => {
              setHalfway(false);
              go("home");
            }}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.butter },
});
