import { FamiljenGrotesk_500Medium } from "@expo-google-fonts/familjen-grotesk/500Medium";
import { FamiljenGrotesk_700Bold } from "@expo-google-fonts/familjen-grotesk/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { type Item, LIST, ME, put, type Who } from "./data";
import { ListPage } from "./list";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { TripPage } from "./trip";
import { UsualPage } from "./usual";

export type Page = "list" | "usual" | "trip";

/** One shopping list for two: strike it off on the way through the shop, split it at the till. */
export default function SharedList({ start = "list" }: { start?: Page }) {
  const [ready] = useFonts({ FamiljenGrotesk_500Medium, FamiljenGrotesk_700Bold });
  const { page, way, go, back } = usePages<Page>("list", start);
  // Opened at the till, everything is already in the basket.
  const [list, setList] = useState<Item[]>(() =>
    start === "trip" ? LIST.map((one) => ({ ...one, done: true })) : LIST,
  );
  const [paid, setPaid] = useState<Who>(ME);
  const [settled, setSettled] = useState(false);

  /** Any change to what was bought opens the bill again. */
  const change = (next: (now: Item[]) => Item[]) => {
    setList(next);
    setSettled(false);
  };
  const edit = (key: string, part: Partial<Item>) =>
    change((now) => now.map((one) => (one.key === key ? { ...one, ...part } : one)));
  const add = (items: Item[]) => change((now) => items.reduce(put, now));

  return (
    <GestureHandlerRootView style={styles.screen}>
      {ready && (
        <PageTurn key={page} way={way}>
          {page === "list" && (
            <ListPage
              list={list}
              onDone={(key, done) => edit(key, { done })}
              onAdd={(item) => add([item])}
              onUsual={() => go("usual")}
              onTill={() => go("trip")}
            />
          )}
          {page === "usual" && (
            <UsualPage
              list={list}
              onAdd={add}
              onRemove={(good) =>
                change((now) => now.filter((one) => one.good !== good || one.done))
              }
              onBack={back}
            />
          )}
          {page === "trip" && (
            <TripPage
              items={list.filter((one) => one.done)}
              paid={paid}
              settled={settled}
              onPaid={(who) => {
                setPaid(who);
                setSettled(false);
              }}
              onEdit={edit}
              onSettle={() => setSettled(true)}
              onNew={() => {
                change((now) => now.filter((one) => !one.done));
                back();
              }}
              onBack={back}
            />
          )}
        </PageTurn>
      )}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
