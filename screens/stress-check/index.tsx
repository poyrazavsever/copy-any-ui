import { AlbertSans_500Medium } from "@expo-google-fonts/albert-sans/500Medium";
import { AlbertSans_600SemiBold } from "@expo-google-fonts/albert-sans/600SemiBold";
import { AlbertSans_700Bold } from "@expo-google-fonts/albert-sans/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Check } from "./check";
import { START_LEVEL } from "./data";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Today } from "./today";

export type Page = "check" | "today";

/** Say how stressed you are from 1 to 10, then get one small thing to do about it. */
export default function StressCheck({ start = "check" }: { start?: Page }) {
  const [ready] = useFonts({ AlbertSans_500Medium, AlbertSans_600SemiBold, AlbertSans_700Bold });
  const { page, way, go } = usePages<Page>("check", start);
  const [level, setLevel] = useState(START_LEVEL);

  if (!ready) return <View style={styles.screen} />;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "check" ? (
          <Check level={level} onLevel={setLevel} onSave={() => go("today")} />
        ) : (
          <Today level={level} onAgain={() => go("check")} />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.sand },
});
