import { Onest_400Regular } from "@expo-google-fonts/onest/400Regular";
import { Onest_500Medium } from "@expo-google-fonts/onest/500Medium";
import { Onest_700Bold } from "@expo-google-fonts/onest/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { CategoryPage } from "./category";
import { CATEGORIES, type CategoryId } from "./data";
import { Month } from "./month";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";

export type Page = "month" | "category";

/** What a month cost: day by day, by category, and one category in full. */
export default function SpendReport({ start = "month" }: { start?: Page }) {
  const [ready] = useFonts({ Onest_400Regular, Onest_500Medium, Onest_700Bold });
  const { page, way, go } = usePages<Page>("month", start);
  const [open, setOpen] = useState<CategoryId>("eating");
  const [day, setDay] = useState(14);
  const at = CATEGORIES.findIndex((one) => one.id === open);
  const category = CATEGORIES[at];
  const next = CATEGORIES[(at + 1) % CATEGORIES.length];

  if (!ready) return <View style={styles.screen} />;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "month" && (
          <Month
            day={day}
            onDay={setDay}
            onOpen={(id) => {
              setOpen(id);
              go("category");
            }}
          />
        )}
        {page === "category" && category && next && (
          <CategoryPage
            key={open}
            category={category}
            next={next}
            onNext={() => setOpen(next.id)}
            onBack={() => go("month")}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.sky },
});
