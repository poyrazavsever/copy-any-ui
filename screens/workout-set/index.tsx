import { BigShoulders_600SemiBold } from "@expo-google-fonts/big-shoulders/600SemiBold";
import { BigShoulders_700Bold } from "@expo-google-fonts/big-shoulders/700Bold";
import { BigShoulders_800ExtraBold } from "@expo-google-fonts/big-shoulders/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { DONE, PLAN } from "./data";
import { PageTurn, usePages } from "./pages";
import { Plan } from "./plan";
import { Rest } from "./rest";
import { SetPage } from "./set";
import { colors } from "./theme";

export type Page = "plan" | "set" | "rest";

/** A gym session: pick up where you were, log a set, rest until the orange has run out. */
export default function WorkoutSet({ start = "plan" }: { start?: Page }) {
  const [ready] = useFonts({
    BigShoulders_600SemiBold,
    BigShoulders_700Bold,
    BigShoulders_800ExtraBold,
  });
  const { page, way, go } = usePages<Page>("plan", start);
  // You rest after a set, so opening on the rest page means one more is done.
  const [done, setDone] = useState(
    DONE.map((sets, index) => (start === "rest" && index === 0 ? sets + 1 : sets)),
  );
  const [current, setCurrent] = useState(0);
  const [loads, setLoads] = useState(PLAN.map(({ weight, reps }) => ({ weight, reps })));

  if (!ready) return <View style={styles.screen} />;

  const load = loads[current];
  const openSet = (index: number) => {
    setCurrent(index);
    go("set");
  };
  const finishSet = () => {
    const now = done.map((sets, index) => (index === current ? sets + 1 : sets));
    setDone(now);
    if (now[current] < PLAN[current].sets) return go("rest");
    // On to the next exercise with sets left, around the end if you started in the middle.
    const order = PLAN.map((_, index) => (current + index) % PLAN.length);
    const next = order.find((index) => now[index] < PLAN[index].sets);
    if (next === undefined) return go("plan");
    setCurrent(next);
    go("rest");
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "plan" && (
          <Plan
            done={done}
            current={current}
            onOpen={openSet}
            onReset={() => {
              setDone(PLAN.map(() => 0));
              setCurrent(0);
            }}
          />
        )}
        {page === "set" && (
          <SetPage
            exercise={PLAN[current]}
            done={done[current]}
            load={load}
            onLoad={(next) => setLoads(loads.map((one, index) => (index === current ? next : one)))}
            onDone={finishSet}
            onBack={() => go("plan")}
          />
        )}
        {page === "rest" && (
          <Rest
            exercise={PLAN[current]}
            done={done[current]}
            load={load}
            onOver={() => go("set")}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.dark },
});
