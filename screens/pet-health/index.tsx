import { Fredoka_400Regular } from "@expo-google-fonts/fredoka/400Regular";
import { Fredoka_500Medium } from "@expo-google-fonts/fredoka/500Medium";
import { Fredoka_600SemiBold } from "@expo-google-fonts/fredoka/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { FIRST_CHOICE, PETS, type PetId, type Visit } from "./data";
import { Health } from "./health";
import { PageTurn, usePages } from "./pages";
import { Pets } from "./pets";
import { colors } from "./theme";
import { VisitPage } from "./visit";

export type Page = "pets" | "health" | "visit";

/** A health book for two pets: weight, vaccinations and the next visit to the vet. */
export default function PetHealth({ start = "pets" }: { start?: Page }) {
  const [ready] = useFonts({ Fredoka_400Regular, Fredoka_500Medium, Fredoka_600SemiBold });
  const { page, way, go, back } = usePages<Page>("pets", start);
  const [chosen, setChosen] = useState<PetId>("miso");
  const [visits, setVisits] = useState<Partial<Record<PetId, Visit>>>({});

  if (!ready) return <View style={styles.screen} />;

  const pet = PETS.find((one) => one.id === chosen) ?? PETS[0];
  const visit = visits[pet.id];

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "pets" && (
          <Pets
            pet={pet}
            visit={visit}
            onPet={setChosen}
            onHealth={() => go("health")}
            onVisit={() => go("visit")}
          />
        )}
        {page === "health" && <Health pet={pet} onVisit={() => go("visit")} onBack={back} />}
        {page === "visit" && (
          <VisitPage
            pet={pet}
            first={visit ?? FIRST_CHOICE}
            onBook={(next) => setVisits({ ...visits, [pet.id]: next })}
            onBack={back}
            onDone={() => go("pets")}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.lilac },
});
