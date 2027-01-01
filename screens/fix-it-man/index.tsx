import { BigShoulders_800ExtraBold } from "@expo-google-fonts/big-shoulders/800ExtraBold";
import { InstrumentSans_500Medium } from "@expo-google-fonts/instrument-sans/500Medium";
import { InstrumentSans_600SemiBold } from "@expo-google-fonts/instrument-sans/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { BROKEN, type BrokenId, HELPERS } from "./data";
import { HelperPage } from "./helper";
import { PageTurn, usePages } from "./pages";
import { Problem } from "./problem";
import { colors } from "./theme";
import { Visit } from "./visit";

export type Page = "problem" | "helper" | "visit";

/** Point at what is broken, pick who comes, and see what was done and what it costs. */
export default function FixItMan({ start = "problem" }: { start?: Page }) {
  const [ready] = useFonts({
    BigShoulders_800ExtraBold,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
  });
  const { page, way, go, back } = usePages<Page>(["problem", "helper", "visit"], start);
  const [picked, setPicked] = useState<BrokenId>("tap");
  const [fault, setFault] = useState("Drips");
  const [who, setWho] = useState(HELPERS[0]?.id);

  const broken = BROKEN.find((one) => one.id === picked);
  const helper = HELPERS.find((one) => one.id === who);
  if (!ready || !broken || !helper) return <View style={styles.screen} />;

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "problem" && (
          <Problem
            broken={broken}
            fault={fault}
            onBroken={(id, what) => {
              setPicked(id);
              setFault(what);
            }}
            onNext={() => go("helper")}
          />
        )}
        {page === "helper" && (
          <HelperPage
            broken={broken}
            helper={helper}
            onHelper={setWho}
            onBook={() => go("visit")}
            onBack={back}
          />
        )}
        {page === "visit" && (
          <Visit
            broken={broken}
            helper={helper}
            finished={way === 0}
            onClose={() => go("problem")}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.wall },
});
