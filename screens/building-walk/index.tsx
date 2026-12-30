import { BigShoulders_800ExtraBold } from "@expo-google-fonts/big-shoulders/800ExtraBold";
import { FamiljenGrotesk_500Medium } from "@expo-google-fonts/familjen-grotesk/500Medium";
import { FamiljenGrotesk_700Bold } from "@expo-google-fonts/familjen-grotesk/700Bold";
import { useFonts } from "expo-font";
import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { BuildingPage } from "./building";
import { STOPS } from "./data";
import { type From, PageView, useAndroidBack } from "./pages";
import { colors } from "./theme";
import { Walk } from "./walk";

export type Page = "walk" | "building";

export default function BuildingWalk({ start = "walk" }: { start?: Page }) {
  const [ready] = useFonts({
    BigShoulders_800ExtraBold,
    FamiljenGrotesk_500Medium,
    FamiljenGrotesk_700Bold,
  });
  const [view, setView] = useState<{ page: Page; from: From }>({ page: start || "walk", from: 0 });
  /** The stop you are at, the same on both pages. */
  const [index, setIndex] = useState(3);
  const { page, from } = view;

  const back = useCallback(() => setView({ page: "walk", from: -1 }), []);
  useAndroidBack(back, page !== "walk");

  if (!ready) return <View style={styles.screen} />;

  return (
    <View style={styles.screen}>
      <PageView shown={page === "walk"} from={from} keep>
        <Walk
          stops={STOPS}
          index={index}
          onIndex={setIndex}
          onOpen={() => setView({ page: "building", from: 1 })}
        />
      </PageView>
      <PageView shown={page === "building"} from={from}>
        <BuildingPage stops={STOPS} index={index} onIndex={setIndex} onBack={back} />
      </PageView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.black },
});
