import { NunitoSans_600SemiBold } from "@expo-google-fonts/nunito-sans/600SemiBold";
import { NunitoSans_700Bold } from "@expo-google-fonts/nunito-sans/700Bold";
import { NunitoSans_800ExtraBold } from "@expo-google-fonts/nunito-sans/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { DONE, HALF_BUILT, type PictureName, SCENES } from "./data";
import { PageTurn, usePages } from "./pages";
import { SceneView } from "./scene";
import { colors } from "./theme";
import { Trip } from "./trip";
import { Words } from "./words";
import { LEVELS, type Level } from "./words-data";

export type Page = "trip" | "scene" | "words";

/** Spanish for a trip: ten scenes in order, a sentence built from tiles, and the words you keep. */
export default function SpeakSpanish({ start = "trip" }: { start?: Page }) {
  const [ready] = useFonts({
    NunitoSans_600SemiBold,
    NunitoSans_700Bold,
    NunitoSans_800ExtraBold,
  });
  const { page, way, go, back } = usePages<Page>("trip", start);
  const [done, setDone] = useState(DONE);
  const [levels, setLevels] = useState(LEVELS);
  const [picked, setPicked] = useState<PictureName>("tomato");
  // Only the sample scene opens half built.
  const [laid, setLaid] = useState(start === "scene" ? HALF_BUILT : []);

  if (!ready) return <View style={styles.screen} />;

  const scene = SCENES.find((one) => one.id === picked) ?? SCENES[0];
  const next = SCENES.find((one) => !done.includes(one.id) && one.id !== picked);

  const open = (id: PictureName) => {
    setPicked(id);
    setLaid([]);
    go("scene");
  };
  const finish = () => setDone((now) => (now.includes(picked) ? now : [...now, picked]));
  const sit = (word: string, level: Level) => setLevels((now) => ({ ...now, [word]: level }));

  return (
    <View style={styles.screen}>
      <PageTurn key={page === "scene" ? picked : page} way={way}>
        {page === "trip" && <Trip done={done} onOpen={open} onWords={() => go("words")} />}
        {page === "scene" && scene && (
          <SceneView
            scene={scene}
            laid={laid}
            next={next}
            onDone={finish}
            onNext={() => (next ? open(next.id) : go("trip"))}
            onBack={back}
          />
        )}
        {page === "words" && (
          <Words done={done} levels={levels} onSit={sit} onTrip={() => go("trip")} />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.paper },
});
