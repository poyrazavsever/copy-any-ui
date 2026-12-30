import { Outfit_400Regular } from "@expo-google-fonts/outfit/400Regular";
import { Outfit_600SemiBold } from "@expo-google-fonts/outfit/600SemiBold";
import { useFonts } from "expo-font";
import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { HOMES, NIGHTS } from "./data";
import { HomePage } from "./home";
import { MapPage } from "./map";
import { type From, PageView, useAndroidBack } from "./pages";
import { Places } from "./places";
import { colors } from "./theme";

export type Page = "places" | "map" | "home";

export default function HomesMap({ start = "places" }: { start?: Page }) {
  const [ready] = useFonts({ Outfit_400Regular, Outfit_600SemiBold });
  const [view, setView] = useState<{ page: Page; from: From }>({
    page: start || "places",
    from: 0,
  });
  /** A home opens from the list or from the map, and goes back to the same one. */
  const [origin, setOrigin] = useState<"places" | "map">("places");
  /** The list and the map share this choice. */
  const [chosen, setChosen] = useState(HOMES[0].id);
  const [nights, setNights] = useState(NIGHTS.first);
  /** The home that is booked, if any. */
  const [booked, setBooked] = useState<string | null>(null);
  const { page, from } = view;
  const home = HOMES.find((item) => item.id === chosen) ?? HOMES[0];

  const back = useCallback(
    () => setView({ page: page === "home" ? origin : "places", from: -1 }),
    [page, origin],
  );
  useAndroidBack(back, page !== "places");

  const open = (source: "places" | "map") => {
    setOrigin(source);
    setView({ page: "home", from: 1 });
  };

  if (!ready) return <View style={styles.screen} />;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageView shown={page === "places"} from={from} keep>
        <Places
          homes={HOMES}
          chosen={chosen}
          onOpen={(id) => {
            setChosen(id);
            open("places");
          }}
          onMap={() => setView({ page: "map", from: 1 })}
        />
      </PageView>
      <PageView shown={page === "map"} from={from}>
        <MapPage
          homes={HOMES}
          chosen={chosen}
          onChoose={setChosen}
          onOpen={() => open("map")}
          onList={back}
        />
      </PageView>
      <PageView shown={page === "home"} from={from}>
        <HomePage
          home={home}
          nights={nights}
          booked={booked === home.id}
          onNights={(next) => {
            setNights(next);
            setBooked(null);
          }}
          onBooked={(yes) => setBooked(yes ? home.id : null)}
          onBack={back}
        />
      </PageView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.cream },
});
