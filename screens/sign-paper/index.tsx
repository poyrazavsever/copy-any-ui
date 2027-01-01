import { DMSans_400Regular } from "@expo-google-fonts/dm-sans/400Regular";
import { DMSans_600SemiBold } from "@expo-google-fonts/dm-sans/600SemiBold";
import { Newsreader_400Regular } from "@expo-google-fonts/newsreader/400Regular";
import { Newsreader_500Medium_Italic } from "@expo-google-fonts/newsreader/500Medium_Italic";
import { Newsreader_600SemiBold } from "@expo-google-fonts/newsreader/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ME, NOW, PEOPLE, SAMPLE, type Signature } from "./data";
import { Read } from "./read";
import { Sign } from "./sign";
import { type Done, State } from "./state";
import { colors } from "./theme";
import { PageTurn, usePages } from "./trail";

export type Page = "read" | "sign" | "state";

/** Read one agreement with plain notes beside it, write your name with the finger, see who is missing. */
export default function SignPaper({ start = "read" }: { start?: Page }) {
  const [ready] = useFonts({
    DMSans_400Regular,
    DMSans_600SemiBold,
    Newsreader_400Regular,
    Newsreader_500Medium_Italic,
    Newsreader_600SemiBold,
  });
  const { page, way, go, back } = usePages<Page>("read", start);
  const [mine, setMine] = useState<Signature | null>(start === "state" ? SAMPLE : null);
  const [fresh, setFresh] = useState(false);
  const [done, setDone] = useState<Done>({ reminded: false, copied: false });
  if (!ready) return <View style={styles.screen} />;

  const people = PEOPLE.map((one) =>
    one.id === ME && mine ? { ...one, signature: mine, when: NOW } : one,
  );

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "read" && (
          <Read
            signed={mine !== null}
            onGo={() => {
              setFresh(false);
              go(mine ? "state" : "sign");
            }}
          />
        )}
        {page === "sign" && (
          <Sign
            sample={start === "sign" ? SAMPLE : null}
            onKeep={(signature) => {
              setMine(signature);
              setFresh(true);
              // A signed paper is not signed twice, so there is no way back to the line.
              go("state", true);
            }}
            onBack={back}
          />
        )}
        {page === "state" && (
          <State people={people} fresh={fresh} done={done} onDone={setDone} onBack={back} />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.desk },
});
