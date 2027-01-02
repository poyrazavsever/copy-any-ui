import { Onest_500Medium } from "@expo-google-fonts/onest/500Medium";
import { Onest_600SemiBold } from "@expo-google-fonts/onest/600SemiBold";
import { Onest_700Bold } from "@expo-google-fonts/onest/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { PLANTS } from "./data";
import { PageTurn, usePages } from "./pages";
import { PlantPage } from "./plant";
import { SillPage } from "./sill";
import { Tabs } from "./tabs";
import { colors } from "./theme";
import { WeekPage } from "./week";

export type Page = "sill" | "plant" | "week";
export type Mark = "done" | "skipped";

/** Six plants on a window sill. Hold a thirsty one to water it, read how it is, and see the week's jobs. */
export default function SillGarden({ start = "sill" }: { start?: Page }) {
  const [ready] = useFonts({ Onest_500Medium, Onest_600SemiBold, Onest_700Bold });
  const { page, way, go, back } = usePages<Page>(["sill", "plant", "week"], start);
  /** Plants that got their water today. */
  const [watered, setWatered] = useState<string[]>([]);
  /** What you did with the other jobs of the week. */
  const [marks, setMarks] = useState<Record<string, Mark | undefined>>({});
  const [open, setOpen] = useState("lily");
  const plant = PLANTS.find((one) => one.id === open);
  if (!ready) return <View style={styles.screen} />;

  const water = (id: string, wet: boolean) => {
    setWatered((now) => [...now.filter((one) => one !== id), ...(wet ? [id] : [])]);
    // Water given beats a job you skipped this morning.
    setMarks((now) => ({ ...now, [id]: undefined }));
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "sill" && (
          <SillPage
            watered={watered}
            onWater={(id) => water(id, true)}
            onOpen={(id) => {
              setOpen(id);
              go("plant");
            }}
          />
        )}
        {page === "plant" && plant && (
          <PlantPage
            plant={plant}
            watered={watered}
            onWater={(wet) => water(plant.id, wet)}
            onBack={back}
          />
        )}
        {page === "week" && (
          <WeekPage
            watered={watered}
            marks={marks}
            onWater={water}
            onMark={(id, mark) => setMarks((now) => ({ ...now, [id]: mark }))}
          />
        )}
      </PageTurn>
      {page !== "plant" && <Tabs page={page} onGo={go} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.wall },
});
