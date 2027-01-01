import { Nunito_600SemiBold } from "@expo-google-fonts/nunito/600SemiBold";
import { Nunito_800ExtraBold } from "@expo-google-fonts/nunito/800ExtraBold";
import { Nunito_900Black } from "@expo-google-fonts/nunito/900Black";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { HALFWAY, learn, recipe, START, TASTE, type Taste } from "./data";
import { Notes } from "./notes";
import { PageTurn, usePages } from "./pages";
import { PourPage } from "./pour";
import { RecipePage } from "./recipe";
import { colors } from "./theme";

export type Page = "recipe" | "pour" | "notes";

/** Weigh for the cups you want, pour four times with the clock, and let the taste change the next one. */
export default function BrewGuide({ start = "recipe" }: { start?: Page }) {
  const [ready] = useFonts({ Nunito_600SemiBold, Nunito_800ExtraBold, Nunito_900Black });
  const { page, way, go, back } = usePages<Page>("recipe", start);
  const [cups, setCups] = useState(2);
  const [tweak, setTweak] = useState(START);
  const [taste, setTaste] = useState<Taste>(TASTE);
  if (!ready) return <View style={styles.screen} />;

  const now = recipe(cups, tweak);

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "recipe" && (
          <RecipePage recipe={now} onCups={setCups} onStart={() => go("pour")} />
        )}
        {page === "pour" && (
          <PourPage
            recipe={now}
            from={start === "pour" && way === 0 ? HALFWAY : 0}
            onDone={() => go("notes", true)}
            onBack={back}
          />
        )}
        {page === "notes" && (
          <Notes
            now={now}
            next={recipe(cups, learn(taste, tweak))}
            taste={taste}
            onTaste={setTaste}
            onKeep={() => {
              setTweak(learn(taste, tweak));
              go("recipe");
            }}
            onBack={back}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
