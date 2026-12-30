import { Lexend_400Regular } from "@expo-google-fonts/lexend/400Regular";
import { Lexend_500Medium } from "@expo-google-fonts/lexend/500Medium";
import { Lexend_600SemiBold } from "@expo-google-fonts/lexend/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Allergies } from "./allergies";
import { AVOID, PROGRESS } from "./data";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Track } from "./track";

export type Page = "allergies" | "track";

/** A lunch delivery: say what you can't eat, then follow the bag to your door. */
export default function OrderTrack({ start = "allergies" }: { start?: Page }) {
  const [ready] = useFonts({ Lexend_400Regular, Lexend_500Medium, Lexend_600SemiBold });
  const { page, way, go } = usePages<Page>("allergies", start);
  const [avoid, setAvoid] = useState(AVOID);
  const [atDoor, setAtDoor] = useState(false);

  if (!ready) return <GestureHandlerRootView style={styles.screen} />;

  const toggle = (id: string) =>
    setAvoid(avoid.includes(id) ? avoid.filter((one) => one !== id) : [...avoid, id]);

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "allergies" && (
          <Allergies avoid={avoid} onToggle={toggle} onSave={() => go("track")} />
        )}
        {page === "track" && (
          <Track
            avoid={avoid}
            progress={PROGRESS}
            atDoor={atDoor}
            onAtDoor={() => setAtDoor(!atDoor)}
            onBack={() => go("allergies")}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
