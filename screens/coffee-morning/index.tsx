import { RedHatDisplay_500Medium } from "@expo-google-fonts/red-hat-display/500Medium";
import { RedHatDisplay_700Bold } from "@expo-google-fonts/red-hat-display/700Bold";
import { RedHatDisplay_800ExtraBold } from "@expo-google-fonts/red-hat-display/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { DRINK, SLOT } from "./data";
import { DrinkPage } from "./drink";
import { PageTurn, usePages } from "./pages";
import { Pickup } from "./pickup";
import { colors } from "./theme";

export type Page = "drink" | "pickup";

/** Coffee before work: make the drink yours, then pick the minute you walk in. */
export default function CoffeeMorning({ start = "drink" }: { start?: Page }) {
  const [ready] = useFonts({
    RedHatDisplay_500Medium,
    RedHatDisplay_700Bold,
    RedHatDisplay_800ExtraBold,
  });
  const { page, way, go } = usePages<Page>("drink", start);
  const [drink, setDrink] = useState(DRINK);
  const [slot, setSlot] = useState(SLOT);
  const [croissant, setCroissant] = useState(false);
  const [ordered, setOrdered] = useState(false);

  if (!ready) return <View style={styles.screen} />;

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "drink" && (
          <DrinkPage
            drink={drink}
            onDrink={(next) => {
              setDrink(next);
              setOrdered(false);
            }}
            onNext={() => go("pickup")}
          />
        )}
        {page === "pickup" && (
          <Pickup
            drink={drink}
            slot={slot}
            croissant={croissant}
            ordered={ordered}
            onSlot={setSlot}
            onCroissant={() => setCroissant(!croissant)}
            onOrder={setOrdered}
            onBack={() => {
              setOrdered(false);
              go("drink");
            }}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.sky },
});
