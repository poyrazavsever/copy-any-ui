import { Newsreader_300Light } from "@expo-google-fonts/newsreader/300Light";
import { Newsreader_300Light_Italic } from "@expo-google-fonts/newsreader/300Light_Italic";
import { Newsreader_400Regular } from "@expo-google-fonts/newsreader/400Regular";
import { Newsreader_500Medium } from "@expo-google-fonts/newsreader/500Medium";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { find, ORDER } from "./data";
import { Order } from "./order";
import { PageTurn, usePages } from "./pages";
import { Shop } from "./shop";
import { colors } from "./theme";
import { VesselPage } from "./vessel";

export type Page = "shop" | "vessel" | "order";

/** A small pottery: one vessel at a time, its size beside a hand, and a tidy order. */
export default function QuietStore({ start = "shop" }: { start?: Page }) {
  const [ready] = useFonts({
    Newsreader_300Light,
    Newsreader_300Light_Italic,
    Newsreader_400Regular,
    Newsreader_500Medium,
  });
  const { page, way, go, back } = usePages<Page>("shop", start);
  const [open, setOpen] = useState({ vessel: "moss", size: "Medium" });
  const [lines, setLines] = useState(ORDER);
  const [wrapped, setWrapped] = useState(true);

  if (!ready) return <View style={styles.screen} />;

  const count = lines.reduce((sum, line) => sum + line.count, 0);
  const { vessel, size } = find(open);

  const change = (index: number, by: number) =>
    setLines(
      lines
        .map((line, i) => (i === index ? { ...line, count: line.count + by } : line))
        .filter((line) => line.count > 0),
    );
  const add = () => {
    const same = lines.findIndex((line) => line.vessel === vessel.id && line.size === size.id);
    if (same >= 0) change(same, 1);
    else setLines([...lines, { vessel: vessel.id, size: size.id, count: 1 }]);
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "shop" && (
          <Shop
            count={count}
            onOpen={(id) => {
              setOpen({ vessel: id, size: "Medium" });
              go("vessel");
            }}
            onOrder={() => go("order")}
          />
        )}
        {page === "vessel" && (
          <VesselPage
            vessel={vessel}
            size={size}
            count={count}
            onSize={(id) => setOpen({ vessel: vessel.id, size: id })}
            onAdd={add}
            onBack={back}
            onOrder={() => go("order")}
          />
        )}
        {page === "order" && (
          <Order
            lines={lines}
            wrapped={wrapped}
            onWrap={setWrapped}
            onCount={change}
            onSent={() => setLines([])}
            onShop={() => go("shop")}
            onBack={back}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.paper },
});
