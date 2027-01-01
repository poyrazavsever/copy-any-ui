import { Newsreader_500Medium } from "@expo-google-fonts/newsreader/500Medium";
import { Onest_500Medium } from "@expo-google-fonts/onest/500Medium";
import { Onest_600SemiBold } from "@expo-google-fonts/onest/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { START_PAGE, STORIES } from "./data";
import { Night } from "./night";
import { PageTurn, usePages } from "./pages";
import { Read } from "./read";
import { Shelf } from "./shelf";
import { colors } from "./theme";

export type Page = "shelf" | "read" | "night";

/** Three stories by length, read one breath at a time, and then the light goes out. */
export default function BedtimeStory({ start = "shelf" }: { start?: Page }) {
  const [ready] = useFonts({ Newsreader_500Medium, Onest_500Medium, Onest_600SemiBold });
  const { page, way, go, back } = usePages<Page>("shelf", start);
  const [index, setIndex] = useState(0);
  const [at, setAt] = useState(start === "read" ? START_PAGE : 0);
  const story = STORIES[index] ?? STORIES[0];
  const tomorrow = STORIES[(index + 1) % STORIES.length];

  return (
    <GestureHandlerRootView style={styles.screen}>
      {ready && story && tomorrow && (
        <PageTurn key={page} way={way}>
          {page === "shelf" && (
            <Shelf
              onOpen={(next) => {
                setIndex(next);
                setAt(0);
                go("read");
              }}
            />
          )}
          {page === "read" && (
            <Read
              story={story}
              at={at}
              onTurn={setAt}
              onEnd={() => go("night", true)}
              onClose={back}
            />
          )}
          {page === "night" && <Night tomorrow={tomorrow} onShelf={() => go("shelf")} />}
        </PageTurn>
      )}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.ground },
});
