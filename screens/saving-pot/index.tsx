import { Figtree_500Medium } from "@expo-google-fonts/figtree/500Medium";
import { Figtree_700Bold } from "@expo-google-fonts/figtree/700Bold";
import { Fredoka_500Medium } from "@expo-google-fonts/fredoka/500Medium";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { FIRST, type PotId, pace } from "./data";
import { PageTurn, usePages } from "./pages";
import { Plan } from "./plan";
import { Pot } from "./pot";
import { Pots } from "./pots";
import { colors } from "./theme";

export type Page = "pots" | "pot" | "plan";

/** Three jars filled to the true level: drop coins in and see the day you arrive come closer. */
export default function SavingPot({ start = "pots" }: { start?: Page }) {
  const [ready] = useFonts({ Figtree_500Medium, Figtree_700Bold, Fredoka_500Medium });
  const { page, way, go, back } = usePages<Page>("pots", start);
  const [plan, setPlan] = useState(FIRST);
  const [openId, setOpenId] = useState<PotId>("trip");
  if (!ready) return <View style={styles.screen} />;

  const open = plan.pots.find((pot) => pot.id === openId);

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "pots" && (
          <Pots
            plan={plan}
            onOpen={(id) => {
              setOpenId(id);
              go("pot");
            }}
            onPlan={() => go("plan")}
          />
        )}
        {page === "pot" && open && (
          <Pot
            pot={open}
            weekly={pace(plan, open.id)}
            onAdd={(sum) =>
              setPlan({
                ...plan,
                pots: plan.pots.map((pot) =>
                  pot.id === open.id ? { ...pot, saved: pot.saved + sum } : pot,
                ),
              })
            }
            onBack={back}
          />
        )}
        {page === "plan" && <Plan plan={plan} onPlan={setPlan} onBack={back} />}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.page },
});
