import { Lexend_400Regular } from "@expo-google-fonts/lexend/400Regular";
import { Lexend_600SemiBold } from "@expo-google-fonts/lexend/600SemiBold";
import { Lexend_800ExtraBold } from "@expo-google-fonts/lexend/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { FIRST_IDEA, type Handover, PARCELS } from "./data";
import { HandoverPage } from "./handover";
import { PageTurn, usePages } from "./pages";
import { Parcels } from "./parcels";
import { colors } from "./theme";
import { Way } from "./way";

export type Page = "parcels" | "way" | "handover";

/** Your parcels, the way each one takes, and somebody to take it when you are out. */
export default function ParcelWay({ start = "parcels" }: { start?: Page }) {
  const [ready] = useFonts({ Lexend_400Regular, Lexend_600SemiBold, Lexend_800ExtraBold });
  const { page, way, go, back } = usePages<Page>("parcels", start);
  const [open, setOpen] = useState(PARCELS[0]?.id);
  const [handovers, setHandovers] = useState<Record<string, Handover>>({});

  const parcel = PARCELS.find((one) => one.id === open);
  if (!ready || !parcel) return <View style={styles.screen} />;

  const chosen = handovers[parcel.id];
  // The list shows the new day too.
  const parcels = PARCELS.map((one) => ({ ...one, day: handovers[one.id]?.day ?? one.day }));

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "parcels" && (
          <Parcels
            parcels={parcels}
            onOpen={(id) => {
              setOpen(id);
              go("way");
            }}
          />
        )}
        {page === "way" && (
          <Way
            parcel={parcel}
            handover={chosen}
            onHandover={() => go("handover")}
            onBack={() => go("parcels")}
          />
        )}
        {page === "handover" && (
          <HandoverPage
            parcel={parcel}
            first={chosen ?? { taker: FIRST_IDEA, day: parcel.day }}
            onSave={(handover) => {
              setHandovers({ ...handovers, [parcel.id]: handover });
              go("way");
            }}
            onBack={back}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.cobalt },
});
