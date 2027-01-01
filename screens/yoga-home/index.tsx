import { Figtree_300Light } from "@expo-google-fonts/figtree/300Light";
import { Figtree_400Regular } from "@expo-google-fonts/figtree/400Regular";
import { Figtree_500Medium } from "@expo-google-fonts/figtree/500Medium";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { ClassPage } from "./class";
import { Classes } from "./classes";
import { CLASSES, SAMPLE } from "./data";
import { PageTurn, usePages } from "./pages";
import { Practice } from "./practice";
import { colors, night } from "./theme";

export type Page = "classes" | "class" | "practice";

/** Yoga at home: pick by the time you have, see what is in it, then one pose at a time. */
export default function YogaHome({ start = "classes" }: { start?: Page }) {
  const [ready] = useFonts({ Figtree_300Light, Figtree_400Regular, Figtree_500Medium });
  const { page, way, go, back } = usePages<Page>("classes", start);
  const [id, setId] = useState(CLASSES[0]?.id);
  // Only the page you open directly begins in the middle of a class.
  const [spot, setSpot] = useState(SAMPLE);
  const one = CLASSES.find((other) => other.id === id) ?? CLASSES[0];

  if (!ready || !one) return <View style={styles.screen} />;

  return (
    <View style={[styles.screen, page === "practice" && { backgroundColor: night.ground }]}>
      <PageTurn key={page} way={way}>
        {page === "classes" && (
          <Classes
            onOpen={(other) => {
              setId(other.id);
              go("class");
            }}
          />
        )}
        {page === "class" && (
          <ClassPage
            one={one}
            onStart={() => {
              setSpot({ pose: 0, left: one.poses[0]?.seconds ?? 0 });
              go("practice");
            }}
            onBack={back}
          />
        )}
        {page === "practice" && (
          <Practice one={one} from={spot} onBack={back} onDone={() => go("classes")} />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.paper },
});
