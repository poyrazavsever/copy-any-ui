import { Geist_400Regular } from "@expo-google-fonts/geist/400Regular";
import { Geist_500Medium } from "@expo-google-fonts/geist/500Medium";
import { Geist_600SemiBold } from "@expo-google-fonts/geist/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { ROBOT } from "./data";
import { PageTurn, usePages } from "./pages";
import { PlanPage } from "./plan";
import { RobotPage } from "./robot";
import { useRun } from "./run";
import { colors } from "./theme";

export type Page = "robot" | "plan";

/** A robot vacuum: see how it is, pick rooms on the plan and watch it drive its lanes. */
export default function RobotClean({ start = "robot" }: { start?: Page }) {
  const [ready] = useFonts({ Geist_400Regular, Geist_500Medium, Geist_600SemiBold });
  const { page, way, go } = usePages<Page>("robot", start);
  const [power, setPower] = useState(ROBOT.power);
  const run = useRun();

  if (!ready) return <View style={styles.screen} />;

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "robot" && (
          <RobotPage
            run={run}
            power={power}
            onPower={setPower}
            onPlan={() => go("plan")}
            onStart={() => {
              run.start();
              go("plan");
            }}
          />
        )}
        {page === "plan" && <PlanPage run={run} onBack={() => go("robot")} />}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.ground },
});
