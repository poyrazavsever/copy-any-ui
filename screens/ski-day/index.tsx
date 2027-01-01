import { BigShoulders_600SemiBold } from "@expo-google-fonts/big-shoulders/600SemiBold";
import { BigShoulders_700Bold } from "@expo-google-fonts/big-shoulders/700Bold";
import { BigShoulders_800ExtraBold } from "@expo-google-fonts/big-shoulders/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { NOW, RUNS, type Spot } from "./data";
import { DayPage } from "./day-page";
import { MountainPage } from "./mountain-page";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { WayPage } from "./way-page";

export type Page = "mountain" | "way" | "day";

/** See what is open, let the easiest way to the hut light up, and look at your day. */
export default function SkiDay({ start = "mountain" }: { start?: Page }) {
  const [ready] = useFonts({
    BigShoulders_600SemiBold,
    BigShoulders_700Bold,
    BigShoulders_800ExtraBold,
  });
  const { page, way, go, back } = usePages<Page>(["mountain", "way", "day"], start);
  const [number, setNumber] = useState(1);
  const [spots, setSpots] = useState<{ from: Spot; to: Spot }>({ from: NOW.spot, to: "hut" });
  const run = RUNS.find((one) => one.number === number);
  if (!ready || !run) return <View style={styles.screen} />;

  const toHut = () => {
    setSpots({ from: NOW.spot, to: "hut" });
    go("way");
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "mountain" && (
          <MountainPage run={run} onRun={setNumber} onWay={toHut} onDay={() => go("day")} />
        )}
        {page === "way" && (
          <WayPage {...spots} onSpots={(from, to) => setSpots({ from, to })} onBack={back} />
        )}
        {page === "day" && <DayPage onWay={toHut} onBack={back} />}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.snow },
});
