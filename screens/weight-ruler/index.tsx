import { PlusJakartaSans_500Medium } from "@expo-google-fonts/plus-jakarta-sans/500Medium";
import { PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans/700Bold";
import { PlusJakartaSans_800ExtraBold } from "@expo-google-fonts/plus-jakarta-sans/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  type Body,
  HEIGHT,
  type HeightUnit,
  inWords,
  START,
  WEIGHT,
  type WeightUnit,
} from "./data";
import { Goal } from "./goal";
import { HeightPage } from "./height";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { WeightPage } from "./weight";

export type Page = "height" | "weight" | "goal";

/** Setting up a body profile in three steps: two rulers to slide and one choice. */
export default function WeightRuler({ start = "height" }: { start?: Page }) {
  const [ready] = useFonts({
    PlusJakartaSans_500Medium,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  const { page, way, go } = usePages<Page>("height", start);
  const [body, setBody] = useState<Body>(START);
  const [heightUnit, setHeightUnit] = useState<HeightUnit>("cm");
  const [weightUnit, setWeightUnit] = useState<WeightUnit>("kg");

  if (!ready) return <View style={styles.screen} />;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "height" && (
          <HeightPage
            cm={body.cm}
            unit={heightUnit}
            onUnit={setHeightUnit}
            onChange={(cm) => setBody((now) => ({ ...now, cm }))}
            onNext={() => go("weight")}
          />
        )}
        {page === "weight" && (
          <WeightPage
            kg={body.kg}
            unit={weightUnit}
            onUnit={setWeightUnit}
            onChange={(kg) => setBody((now) => ({ ...now, kg }))}
            onNext={() => go("goal")}
            onBack={() => go("height")}
          />
        )}
        {page === "goal" && (
          <Goal
            goal={body.goal}
            says={`${inWords(HEIGHT[heightUnit], body.cm)}, ${inWords(WEIGHT[weightUnit], body.kg)}`}
            onChange={(goal) => setBody((now) => ({ ...now, goal }))}
            onBack={() => go("weight")}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.lavender },
});
