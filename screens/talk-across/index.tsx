import { PlusJakartaSans_500Medium } from "@expo-google-fonts/plus-jakarta-sans/500Medium";
import { PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { PHRASES, type Tongue } from "./data";
import { PageTurn, usePages } from "./pages";
import { Phrases } from "./phrases";
import { Show } from "./show";
import { Talk } from "./talk";
import { colors } from "./theme";

export type Page = "talk" | "phrases" | "show";

/** One phone between two people: each holds their half and speaks. Or hold up a ready phrase. */
export default function TalkAcross({ start = "talk" }: { start?: Page }) {
  const [ready] = useFonts({ PlusJakartaSans_500Medium, PlusJakartaSans_700Bold });
  const { page, way, go, back } = usePages<Page>("talk", start);
  const [tongue, setTongue] = useState<Tongue>("tr");
  const [openAt, setOpenAt] = useState(3);
  if (!ready) return <View style={styles.screen} />;

  const phrase = PHRASES[openAt] ?? PHRASES[0];

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "talk" && <Talk tongue={tongue} onPhrases={() => go("phrases")} />}
        {page === "phrases" && (
          <Phrases
            tongue={tongue}
            openAt={openAt}
            onTongue={setTongue}
            onOpen={setOpenAt}
            onShow={() => go("show")}
            onBack={() => go("talk")}
          />
        )}
        {page === "show" && phrase && <Show phrase={phrase} tongue={tongue} onClose={back} />}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.ice },
});
