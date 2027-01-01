import { Sora_400Regular } from "@expo-google-fonts/sora/400Regular";
import { Sora_600SemiBold } from "@expo-google-fonts/sora/600SemiBold";
import { Sora_700Bold } from "@expo-google-fonts/sora/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { HALFWAY, LAST, NOTE, PLAN, POOL, SWUM, type Swim } from "./data";
import { Done } from "./done";
import { PageTurn, usePages } from "./pages";
import { Plan } from "./plan";
import { Pool } from "./pool";
import { colors } from "./theme";

export type Page = "plan" | "pool" | "done";

const SAMPLE: Record<Page, Swim> = { plan: [], pool: SWUM.slice(0, HALFWAY), done: SWUM };

/** Set the session as lanes, count lengths with a wet finger, read true sums at the end. */
export default function SwimLaps({ start = "plan" }: { start?: Page }) {
  const [ready] = useFonts({ Sora_400Regular, Sora_600SemiBold, Sora_700Bold });
  const { page, way, go } = usePages<Page>("plan", start);
  const [plan, setPlan] = useState(PLAN);
  const [swim, setSwim] = useState<Swim>(SAMPLE[start || "plan"]);
  const [seconds, setSeconds] = useState(swim[swim.length - 1] ?? 0);
  const [note, setNote] = useState(start === "done" ? NOTE : "");
  const [last, setLast] = useState(LAST);
  if (!ready) return <View style={styles.screen} />;

  const finish = swim[swim.length - 1] ?? 0;

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "plan" && (
          <Plan
            plan={plan}
            last={last}
            onChange={setPlan}
            onStart={() => {
              setSwim([]);
              setSeconds(0);
              setNote("");
              go("pool");
            }}
          />
        )}
        {page === "pool" && (
          <Pool
            plan={plan}
            swim={swim}
            seconds={seconds}
            onSeconds={setSeconds}
            onSwim={setSwim}
            onFinish={() => go(swim.length > 0 ? "done" : "plan")}
          />
        )}
        {page === "done" && (
          <Done
            plan={plan}
            swim={swim}
            note={note}
            onNote={setNote}
            onSave={() => {
              setLast({ when: "Today", metres: swim.length * POOL, seconds: finish });
              go("plan");
            }}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.ink },
});
