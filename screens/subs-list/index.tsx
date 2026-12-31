import { FamiljenGrotesk_400Regular } from "@expo-google-fonts/familjen-grotesk/400Regular";
import { FamiljenGrotesk_500Medium } from "@expo-google-fonts/familjen-grotesk/500Medium";
import { FamiljenGrotesk_700Bold } from "@expo-google-fonts/familjen-grotesk/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { All, type Place } from "./all";
import { SUBS, type Sub } from "./data";
import { Month } from "./month";
import { One } from "./one";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";

export type Page = "all" | "one" | "month";

/** What you pay every month as bands of colour, each subscription up close, and the days money leaves. */
export default function SubsList({ start = "all" }: { start?: Page }) {
  const [ready] = useFonts({
    FamiljenGrotesk_400Regular,
    FamiljenGrotesk_500Medium,
    FamiljenGrotesk_700Bold,
  });
  const { page, way, go, back } = usePages<Page>("all", start);
  const [subs, setSubs] = useState(SUBS);
  const [open, setOpen] = useState<{ id: string; from?: Place }>({ id: "films" });

  if (!ready) return <View style={styles.screen} />;

  const sub = subs.find((one) => one.id === open.id);
  const show = (id: string, from?: Place) => {
    setOpen({ id, from });
    go("one");
  };
  const change = (part: Partial<Sub>) =>
    setSubs(subs.map((one) => (one.id === open.id ? { ...one, ...part } : one)));

  return (
    <View style={styles.screen}>
      {/* A page that grows out of its band does not slide as well. */}
      <PageTurn key={page} way={page === "one" && open.from ? 0 : way}>
        {page === "all" && <All subs={subs} onOpen={show} onMonth={() => go("month")} />}
        {page === "one" && sub && (
          <One sub={sub} from={open.from} onChange={change} onBack={back} />
        )}
        {page === "month" && <Month subs={subs} onOpen={show} onBack={back} />}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.night },
});
