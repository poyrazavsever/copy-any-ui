import { FamiljenGrotesk_500Medium } from "@expo-google-fonts/familjen-grotesk/500Medium";
import { FamiljenGrotesk_700Bold } from "@expo-google-fonts/familjen-grotesk/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Chair } from "./chair";
import { find, SAVED } from "./data";
import { PageTurn, usePages } from "./pages";
import { SavedPage } from "./saved";
import { Shop } from "./shop";
import { colors } from "./theme";

export type Page = "shop" | "chair" | "saved";

/** Chairs and stools. Tap one and it lands in an empty room; keep the ones that fit. */
export default function SeatStore({ start = "shop" }: { start?: Page }) {
  const [ready] = useFonts({ FamiljenGrotesk_500Medium, FamiljenGrotesk_700Bold });
  const { page, way, go, open: openPage, back } = usePages<Page>("shop", start);
  const [open, setOpen] = useState("wing");
  const [count, setCount] = useState(1);
  const [saved, setSaved] = useState(SAVED);
  const [ordered, setOrdered] = useState(false);

  if (!ready) return <View style={styles.screen} />;

  const kept = saved.find((item) => item.id === open);
  const seats = saved.reduce((sum, item) => sum + item.count, 0);

  const change = (id: string, next: number) =>
    setSaved(
      saved
        .map((item) => (item.id === id ? { ...item, count: next } : item))
        .filter((item) => item.count > 0),
    );
  const show = (id: string) => {
    setOpen(id);
    setCount(1);
    openPage("chair");
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "shop" && <Shop saved={seats} onOpen={show} onSaved={() => go("saved")} />}
        {page === "chair" && (
          <Chair
            seat={find(open)}
            count={kept?.count ?? count}
            isSaved={kept !== undefined}
            onCount={(next) => (kept ? change(open, next) : setCount(next))}
            onSave={() => {
              setOrdered(false);
              setSaved([{ id: open, count }, ...saved]);
            }}
            onSaved={() => go("saved")}
            onBack={back}
          />
        )}
        {page === "saved" && (
          <SavedPage
            saved={saved}
            ordered={ordered}
            onCount={change}
            onOpen={show}
            onOrder={() => {
              setSaved([]);
              setOrdered(true);
            }}
            onShop={() => go("shop")}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.page },
});
