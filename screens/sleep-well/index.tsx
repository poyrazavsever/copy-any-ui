import { Nunito_600SemiBold } from "@expo-google-fonts/nunito/600SemiBold";
import { Nunito_800ExtraBold } from "@expo-google-fonts/nunito/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { type Habit, type Mood, PLAN } from "./data";
import { EveningPage } from "./evening";
import { HabitsPage } from "./habits";
import { MorningPage } from "./morning";
import { PageTurn, useTabs } from "./pages";
import { Tabs } from "./tabs";
import { colors } from "./theme";

export type Page = "evening" | "morning" | "habits";

/** Plan the night on a clock, see in the morning how it went, and compare two weeks of habits. */
export default function SleepWell({ start = "evening" }: { start?: Page }) {
  const [ready] = useFonts({ Nunito_600SemiBold, Nunito_800ExtraBold });
  const { page, way, go } = useTabs<Page>(["evening", "morning", "habits"], start);
  const [plan, setPlan] = useState(PLAN);
  const [alarm, setAlarm] = useState(false);
  /** Said on the morning page, counted on the habits page. */
  const [mood, setMood] = useState<Mood>("rested");
  const [without, setWithout] = useState<Habit[]>(["coffee"]);
  const ground = { backgroundColor: page === "morning" ? colors.morning : colors.night };
  if (!ready) return <View style={[styles.screen, ground]} />;

  return (
    <GestureHandlerRootView style={[styles.screen, ground]}>
      <PageTurn key={page} way={way}>
        {page === "evening" && (
          <EveningPage plan={plan} onPlan={setPlan} alarm={alarm} onAlarm={setAlarm} />
        )}
        {page === "morning" && <MorningPage mood={mood} onMood={setMood} />}
        {page === "habits" && <HabitsPage mood={mood} without={without} onWithout={setWithout} />}
      </PageTurn>
      <Tabs page={page} onPage={go} />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, overflow: "hidden" } });
