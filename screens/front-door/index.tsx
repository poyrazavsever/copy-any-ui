import { FamiljenGrotesk_400Regular } from "@expo-google-fonts/familjen-grotesk/400Regular";
import { FamiljenGrotesk_600SemiBold } from "@expo-google-fonts/familjen-grotesk/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { doorbell, RULES, type Visit } from "./data";
import { Day } from "./day";
import { Door } from "./door";
import { PageTurn, usePages } from "./pages";
import { RulesPage } from "./rules";
import { colors } from "./theme";

export type Page = "door" | "day" | "rules";

/** Who is at the door: speak, say a ready sentence or open. The day behind it, and the rules. */
export default function FrontDoor({ start = "door" }: { start?: Page }) {
  const [ready] = useFonts({ FamiljenGrotesk_400Regular, FamiljenGrotesk_600SemiBold });
  const { page, way, go, back } = usePages<Page>("door", start);
  const [visit, setVisit] = useState<Visit>("rings");
  const [rules, setRules] = useState(RULES);
  if (!ready) return <View style={styles.screen} />;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "door" && (
          <Door
            visit={visit}
            seen={rules.seen}
            onSay={(answer) => {
              doorbell.say(answer);
              setVisit(answer);
            }}
            onTaken={() => setVisit("in")}
            onDay={() => go("day")}
            onRules={() => go("rules")}
          />
        )}
        {page === "day" && (
          <Day visit={visit} onTaken={() => setVisit("in")} onDoor={() => go("door")} />
        )}
        {page === "rules" && <RulesPage rules={rules} onChange={setRules} onBack={back} />}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.dusk },
});
