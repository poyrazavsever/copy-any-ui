import { Nunito_600SemiBold } from "@expo-google-fonts/nunito/600SemiBold";
import { Nunito_800ExtraBold } from "@expo-google-fonts/nunito/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Bag } from "./bag";
import { FIRST, FIRST_TIMES, sum } from "./data";
import { Order } from "./order";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Time } from "./time";

export type Page = "bag" | "time" | "order";

/** Fill a laundry bag, say when to fetch it, and look into the machine. */
export default function LaundryPick({ start = "bag" }: { start?: Page }) {
  const [ready] = useFonts({ Nunito_600SemiBold, Nunito_800ExtraBold });
  const { page, way, go, back } = usePages<Page>(["bag", "time", "order"], start);
  const [counts, setCounts] = useState(FIRST);
  const [times, setTimes] = useState(FIRST_TIMES);
  const [ordered, setOrdered] = useState(start === "order");
  if (!ready) return <View style={styles.screen} />;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "bag" && <Bag counts={counts} onCounts={setCounts} onNext={() => go("time")} />}
        {page === "time" && (
          <Time
            times={times}
            price={sum(counts, "price")}
            ordered={ordered}
            onTimes={setTimes}
            onOrder={() => {
              setOrdered(true);
              go("order");
            }}
            onBack={back}
          />
        )}
        {page === "order" && (
          <Order
            counts={counts}
            times={times}
            onChange={() => go("time")}
            onClose={() => {
              setOrdered(false);
              go("bag");
            }}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
