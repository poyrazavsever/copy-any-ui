import { BricolageGrotesque_500Medium } from "@expo-google-fonts/bricolage-grotesque/500Medium";
import { BricolageGrotesque_700Bold } from "@expo-google-fonts/bricolage-grotesque/700Bold";
import { BricolageGrotesque_800ExtraBold } from "@expo-google-fonts/bricolage-grotesque/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { FIRST_DAYS, FIRST_NOTE } from "./data";
import { PageTurn, usePages } from "./pages";
import { Pet } from "./pet";
import { Sitter } from "./sitter";
import { colors } from "./theme";
import { Walk } from "./walk";

export type Page = "pet" | "sitter" | "walk";

/** What a sitter must know about your dog, the days Ana is free, and the walk as a red lead. */
export default function PetSitter({ start = "pet" }: { start?: Page }) {
  const [ready] = useFonts({
    BricolageGrotesque_500Medium,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
  });
  const { page, way, go, back } = usePages<Page>("pet", start);
  const [picked, setPicked] = useState(FIRST_DAYS);
  const [note, setNote] = useState(FIRST_NOTE);
  const [asked, setAsked] = useState(false);
  if (!ready) return <View style={styles.screen} />;

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "pet" && <Pet onNext={() => go("sitter")} />}
        {page === "sitter" && (
          <Sitter
            picked={picked}
            note={note}
            asked={asked}
            onPick={(day) =>
              setPicked(
                picked.includes(day) ? picked.filter((one) => one !== day) : [...picked, day],
              )
            }
            onNote={setNote}
            onAsk={() => setAsked(true)}
            onWalk={() => go("walk")}
            onBack={back}
          />
        )}
        {page === "walk" && <Walk onBack={back} />}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
