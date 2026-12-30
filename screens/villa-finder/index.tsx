import { RedHatDisplay_500Medium } from "@expo-google-fonts/red-hat-display/500Medium";
import { RedHatDisplay_700Bold } from "@expo-google-fonts/red-hat-display/700Bold";
import { useFonts } from "expo-font";
import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { HOUSES, type Visit } from "./data";
import { Explore } from "./explore";
import { HousePage } from "./house";
import { type From, PageView, useAndroidBack } from "./pages";
import { colors } from "./theme";
import { VisitPage } from "./visit";

export type Page = "explore" | "house" | "visit";

/** What is chosen when the app opens. */
const FIRST_VISIT: Visit = { day: 13, hour: "18:00" };

export default function VillaFinder({ start = "explore" }: { start?: Page }) {
  const [ready] = useFonts({ RedHatDisplay_500Medium, RedHatDisplay_700Bold });
  const [view, setView] = useState<{ page: Page; from: From }>({
    page: start || "explore",
    from: 0,
  });
  const [index, setIndex] = useState(0);
  const [saved, setSaved] = useState<string[]>([]);
  const [visit, setVisit] = useState(FIRST_VISIT);
  const [booked, setBooked] = useState(false);
  const { page, from } = view;
  const house = HOUSES[index];

  const back = useCallback(
    () => setView({ page: page === "visit" ? "house" : "explore", from: -1 }),
    [page],
  );
  useAndroidBack(back, page !== "explore");

  const save = (id: string) =>
    setSaved((now) => (now.includes(id) ? now.filter((other) => other !== id) : [...now, id]));

  if (!ready) return <View style={styles.screen} />;

  return (
    <View style={styles.screen}>
      <PageView shown={page === "explore"} from={from} keep>
        <Explore
          houses={HOUSES}
          index={index}
          saved={saved}
          onIndex={setIndex}
          onSave={save}
          onOpen={() => setView({ page: "house", from: 1 })}
        />
      </PageView>
      <PageView shown={page === "house"} from={from}>
        <HousePage
          house={house}
          saved={saved.includes(house.id)}
          onSave={() => save(house.id)}
          onBack={back}
          onVisit={() => {
            setBooked(false);
            setView({ page: "visit", from: 1 });
          }}
        />
      </PageView>
      <PageView shown={page === "visit"} from={from}>
        <VisitPage
          house={house}
          visit={visit}
          booked={booked}
          onVisit={(next) => {
            setVisit(next);
            setBooked(false);
          }}
          onBooked={setBooked}
          onBack={back}
        />
      </PageView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.night },
});
