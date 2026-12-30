import { Nunito_600SemiBold } from "@expo-google-fonts/nunito/600SemiBold";
import { Nunito_800ExtraBold } from "@expo-google-fonts/nunito/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { DONE } from "./data";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Today } from "./today";
import { Week } from "./week";

export type Page = "today" | "week";

/** A mole who cheers up with every small good thing you do for yourself. */
export default function MoleCare({ start = "today" }: { start?: Page }) {
  const [ready] = useFonts({ Nunito_600SemiBold, Nunito_800ExtraBold });
  const { page, way, go } = usePages<Page>("today", start);
  const [done, setDone] = useState(DONE);

  if (!ready) return <View style={styles.screen} />;

  const toggle = (id: string) =>
    setDone(done.includes(id) ? done.filter((one) => one !== id) : [...done, id]);

  return (
    <View style={[styles.screen, page === "week" && { backgroundColor: colors.white }]}>
      <PageTurn key={page} way={way}>
        {page === "today" ? (
          <Today done={done} onToggle={toggle} onOpen={go} />
        ) : (
          <Week done={done} onOpen={go} />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.lilac },
});
