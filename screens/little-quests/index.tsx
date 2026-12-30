import { Sora_400Regular } from "@expo-google-fonts/sora/400Regular";
import { Sora_600SemiBold } from "@expo-google-fonts/sora/600SemiBold";
import { Sora_700Bold } from "@expo-google-fonts/sora/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Crew } from "./crew";
import { CREW, QUESTS, STARS_PER_STEP, YOU } from "./data";
import { PageTurn, usePages } from "./pages";
import { TabBar } from "./parts";
import { Quests } from "./quests";
import { Ranks } from "./ranks";
import { colors } from "./theme";

export type Page = "quests" | "crew" | "ranks";

/** Small real tasks as a quest, a character to walk it with, and a ranking of friends. */
export default function LittleQuests({ start = "quests" }: { start?: Page }) {
  const [ready] = useFonts({ Sora_400Regular, Sora_600SemiBold, Sora_700Bold });
  const { page, way, go } = usePages<Page>("quests", start);
  const [mateId, setMateId] = useState(YOU.mate);
  const [stars, setStars] = useState(YOU.stars);
  const [step, setStep] = useState(YOU.step);
  const [questAt, setQuestAt] = useState(0);

  const mate = CREW.find((one) => one.id === mateId) ?? CREW[0];
  const quest = QUESTS[questAt % QUESTS.length];
  if (!ready || !mate || !quest) return <View style={styles.screen} />;

  const next = () => {
    if (step < quest.steps.length) {
      setStep(step + 1);
      setStars(stars + STARS_PER_STEP);
    } else {
      setQuestAt(questAt + 1);
      setStep(0);
    }
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "quests" && (
          <Quests mate={mate} quest={quest} step={step} stars={stars} onNext={next} />
        )}
        {page === "crew" && (
          <Crew
            picked={mate.id}
            onPick={(id) => {
              setMateId(id);
              go("quests");
            }}
          />
        )}
        {page === "ranks" && <Ranks mate={mate} stars={stars} />}
      </PageTurn>
      <TabBar page={page} onOpen={go} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.night },
});
