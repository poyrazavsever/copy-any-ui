import { AlbertSans_400Regular } from "@expo-google-fonts/albert-sans/400Regular";
import { AlbertSans_600SemiBold } from "@expo-google-fonts/albert-sans/600SemiBold";
import { BigShoulders_700Bold } from "@expo-google-fonts/big-shoulders/700Bold";
import { BigShoulders_900Black } from "@expo-google-fonts/big-shoulders/900Black";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { PEAKS } from "./data";
import { PageTurn, usePages } from "./pages";
import { PeakPage } from "./peak";
import { Program } from "./program";
import { colors } from "./theme";

export type Page = "peak" | "program";

/** Guided mountain trips: the mountain first, then its days along a height profile. */
export default function PeakPlan({ start = "peak" }: { start?: Page }) {
  const [ready] = useFonts({
    AlbertSans_400Regular,
    AlbertSans_600SemiBold,
    BigShoulders_700Bold,
    BigShoulders_900Black,
  });
  const { page, way, go } = usePages<Page>("peak", start);
  const [chosen, setChosen] = useState("arven");
  const [joined, setJoined] = useState<string[]>([]);
  const peak = PEAKS.find((one) => one.id === chosen) ?? PEAKS[0];

  if (!ready || !peak) return <View style={styles.screen} />;

  const join = () =>
    setJoined(
      joined.includes(peak.id) ? joined.filter((id) => id !== peak.id) : [...joined, peak.id],
    );

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "peak" && (
          <PeakPage peak={peak} onPick={setChosen} onOpen={() => go("program")} />
        )}
        {page === "program" && (
          <Program
            peak={peak}
            joined={joined.includes(peak.id)}
            onJoin={join}
            onBack={() => go("peak")}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.slate },
});
