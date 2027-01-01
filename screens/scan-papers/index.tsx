import { Onest_400Regular } from "@expo-google-fonts/onest/400Regular";
import { Onest_500Medium } from "@expo-google-fonts/onest/500Medium";
import { Onest_700Bold } from "@expo-google-fonts/onest/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { type Kind, LETTER, SCANNED, TABLE } from "./data";
import { FilePage } from "./file";
import { PagesPage } from "./pages";
import { Scan } from "./scan";
import { colors } from "./theme";
import { PageTurn, usePages } from "./trail";

export type Page = "scan" | "pages" | "file";

/** Cut a letter off the table, put its pages in order, and send it with a name and a reminder. */
export default function ScanPapers({ start = "scan" }: { start?: Page }) {
  const [ready] = useFonts({ Onest_400Regular, Onest_500Medium, Onest_700Bold });
  const { page, way, go, back } = usePages<Page>("scan", start);
  const [pages, setPages] = useState(start === "pages" || start === "file" ? LETTER : SCANNED);
  const [openId, setOpenId] = useState(pages[0]?.id ?? 0);
  /** How many sheets have been taken off the table. */
  const [taken, setTaken] = useState(0);
  if (!ready) return <View style={styles.screen} />;

  const sheet: Kind = TABLE[taken % TABLE.length] ?? "bill";

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "scan" && (
          <Scan
            key={taken}
            kind={sheet}
            count={pages.length}
            onPages={() => go("pages")}
            onKeep={(crop) => {
              const id = 100 + taken;
              setPages([...pages, { id, kind: sheet, crop, turn: 0, grey: false }]);
              setOpenId(id);
              setTaken(taken + 1);
              go("pages");
            }}
          />
        )}
        {page === "pages" && (
          <PagesPage
            pages={pages}
            openId={openId}
            onOpen={setOpenId}
            onChange={setPages}
            onAdd={() => go("scan")}
            onDone={() => go("file")}
          />
        )}
        {page === "file" && <FilePage pages={pages} onBack={back} />}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.desk },
});
