import { Manrope_500Medium } from "@expo-google-fonts/manrope/500Medium";
import { Manrope_700Bold } from "@expo-google-fonts/manrope/700Bold";
import { Manrope_800ExtraBold } from "@expo-google-fonts/manrope/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Bag } from "./bag";
import { BAG, type BagLine, find } from "./data";
import { Jacket } from "./jacket";
import { PageTurn, usePages } from "./pages";
import { Shop } from "./shop";
import { colors } from "./theme";

export type Page = "shop" | "jacket" | "bag";

/** A small shop for down jackets: the shelf, one jacket in its colours, and your bag. */
export default function JacketShop({ start = "shop" }: { start?: Page }) {
  const [ready] = useFonts({ Manrope_500Medium, Manrope_700Bold, Manrope_800ExtraBold });
  const { page, way, go, back } = usePages<Page>("shop", start);
  const [open, setOpen] = useState({ model: "firn", look: "steel" });
  const [size, setSize] = useState("M");
  const [lines, setLines] = useState(BAG);
  const [placed, setPlaced] = useState<BagLine | null>(null);

  if (!ready) return <View style={styles.screen} />;

  const count = lines.reduce((sum, line) => sum + line.count, 0);
  const { model, look } = find(open.model, open.look);

  const change = (index: number, by: number) =>
    setLines(
      lines
        .map((line, i) => (i === index ? { ...line, count: line.count + by } : line))
        .filter((line) => line.count > 0),
    );
  const add = () => {
    setPlaced(null);
    const same = lines.findIndex(
      (line) => line.model === model.id && line.look === look.id && line.size === size,
    );
    if (same >= 0) change(same, 1);
    else setLines([{ model: model.id, look: look.id, size, count: 1 }, ...lines]);
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "shop" && (
          <Shop
            count={count}
            onOpen={(nextModel, nextLook) => {
              setOpen({ model: nextModel, look: nextLook });
              go("jacket");
            }}
            onBag={() => go("bag")}
          />
        )}
        {page === "jacket" && (
          <Jacket
            model={model}
            look={look}
            size={size}
            count={count}
            onLook={(next) => setOpen({ model: model.id, look: next })}
            onSize={setSize}
            onAdd={add}
            onBack={() => go("shop")}
            onBag={() => go("bag")}
          />
        )}
        {page === "bag" && (
          <Bag
            lines={lines}
            placed={placed}
            onCount={change}
            onPlace={() => {
              setLines([]);
              setPlaced(lines[0]);
            }}
            onShop={() => go("shop")}
            onBack={back}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.snow },
});
