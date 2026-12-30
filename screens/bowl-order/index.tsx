import { Figtree_500Medium } from "@expo-google-fonts/figtree/500Medium";
import { Figtree_700Bold } from "@expo-google-fonts/figtree/700Bold";
import { YoungSerif_400Regular } from "@expo-google-fonts/young-serif/400Regular";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { BASKET, DISHES, type Line, PICKED } from "./data";
import { DishPage } from "./dish";
import { Menu } from "./menu";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Welcome } from "./welcome";

export type Page = "welcome" | "menu" | "dish";

/** Lunch from one kitchen: a welcome, today's bowls, and a bowl made the way you like it. */
export default function BowlOrder({ start = "welcome" }: { start?: Page }) {
  const [ready] = useFonts({ Figtree_500Medium, Figtree_700Bold, YoungSerif_400Regular });
  const { page, way, go } = usePages<Page>("welcome", start);
  const [open, setOpen] = useState(DISHES[0].id);
  const [picked, setPicked] = useState(PICKED);
  const [basket, setBasket] = useState(BASKET);
  const [ordered, setOrdered] = useState(false);

  if (!ready) return <View style={styles.screen} />;

  const dish = DISHES.find((one) => one.id === open) ?? DISHES[0];
  const extras = picked[dish.id] ?? [];
  // After an order is placed, the next bowl starts a new basket.
  const add = (lines: Line[]) => {
    setBasket(ordered ? lines : [...basket, ...lines]);
    setOrdered(false);
  };
  const remove = (id: string) => {
    const last = basket.map((line) => line.dish).lastIndexOf(id);
    setBasket(basket.filter((_, at) => at !== last));
  };
  const toggle = (id: string) =>
    setPicked({
      ...picked,
      [dish.id]: extras.includes(id) ? extras.filter((one) => one !== id) : [...extras, id],
    });

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "welcome" && <Welcome onStart={() => go("menu")} />}
        {page === "menu" && (
          <Menu
            basket={basket}
            ordered={ordered}
            onOpen={(id) => {
              setOpen(id);
              go("dish");
            }}
            onAdd={(id) => add([{ dish: id, extras: [] }])}
            onRemove={remove}
            onOrder={() => setOrdered(true)}
          />
        )}
        {page === "dish" && (
          <DishPage
            dish={dish}
            extras={extras}
            onToggle={toggle}
            onAdd={(count) => {
              add(Array.from({ length: count }, () => ({ dish: dish.id, extras })));
              go("menu");
            }}
            onBack={() => go("menu")}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.cream },
});
