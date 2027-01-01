import { FamiljenGrotesk_500Medium } from "@expo-google-fonts/familjen-grotesk/500Medium";
import { FamiljenGrotesk_700Bold } from "@expo-google-fonts/familjen-grotesk/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { PITCHES, type Want } from "./data";
import { Pack, type Packing } from "./pack";
import { PageTurn, usePages } from "./pages";
import { PitchPage } from "./pitch";
import { Site } from "./site";
import { colors } from "./theme";

export type Page = "site" | "pitch" | "pack";

const PACKED: Packing = {
  people: 2,
  rain: true,
  packed: ["Tent", "Sleeping bags", "Gas"],
  lent: ["Stove"],
};

/** Find a pitch on the map, look at its sun and its neighbours, and pack for it. */
export default function CampPitch({ start = "site" }: { start?: Page }) {
  const [ready] = useFonts({ FamiljenGrotesk_500Medium, FamiljenGrotesk_700Bold });
  const { page, way, go, back } = usePages<Page>(["site", "pitch", "pack"], start);
  const [wants, setWants] = useState<Want[]>([]);
  const [picked, setPicked] = useState(16);
  const [booked, setBooked] = useState<number | null>(null);
  const [packing, setPacking] = useState(PACKED);

  const pitch = PITCHES.find((one) => one.number === picked);
  if (!ready || !pitch) return <View style={styles.screen} />;

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "site" && (
          <Site
            pitch={pitch}
            wants={wants}
            onWants={setWants}
            onPick={setPicked}
            onOpen={() => go("pitch")}
            onPack={() => go("pack")}
          />
        )}
        {page === "pitch" && (
          <PitchPage
            pitch={pitch}
            onBook={() => {
              setBooked(picked);
              go("pack");
            }}
            onBack={back}
          />
        )}
        {page === "pack" && (
          <Pack packing={packing} booked={booked} onChange={setPacking} onBack={back} />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.grass },
});
