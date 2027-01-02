import { Sora_400Regular } from "@expo-google-fonts/sora/400Regular";
import { Sora_500Medium } from "@expo-google-fonts/sora/500Medium";
import { Sora_600SemiBold } from "@expo-google-fonts/sora/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import type { Spare } from "./data";
import { DayPage } from "./day";
import { MonthPage } from "./month";
import { NowPage } from "./now";
import { PageTurn, useTabs } from "./pages";
import { Tabs } from "./tabs";
import { colors } from "./theme";

export type Page = "now" | "day" | "month";

const GROUND = { now: colors.evening, day: colors.paper, month: colors.mintPage };

/** A house with a roof full of panels: where the sun goes now, yesterday by the hour, last month's bill. */
export default function HomeEnergy({ start = "now" }: { start?: Page }) {
  const [ready] = useFonts({ Sora_400Regular, Sora_500Medium, Sora_600SemiBold });
  const { page, way, go } = useTabs<Page>(["now", "day", "month"], start);
  const [spare, setSpare] = useState<Spare>("both");
  const [hour, setHour] = useState(11);
  /** The tip on the month page, taken or not. */
  const [moved, setMoved] = useState(false);
  const ground = { backgroundColor: GROUND[page] };
  if (!ready) return <View style={[styles.screen, ground]} />;

  return (
    <GestureHandlerRootView style={[styles.screen, ground]}>
      <Tabs page={page} onPage={go} />
      <PageTurn key={page} way={way}>
        {page === "now" && <NowPage spare={spare} onSpare={setSpare} />}
        {page === "day" && <DayPage hour={hour} onHour={setHour} />}
        {page === "month" && <MonthPage moved={moved} onMoved={setMoved} />}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, overflow: "hidden" } });
