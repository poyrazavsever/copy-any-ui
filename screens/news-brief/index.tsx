import { HankenGrotesk_500Medium } from "@expo-google-fonts/hanken-grotesk/500Medium";
import { HankenGrotesk_700Bold } from "@expo-google-fonts/hanken-grotesk/700Bold";
import { Newsreader_400Regular } from "@expo-google-fonts/newsreader/400Regular";
import { Newsreader_600SemiBold } from "@expo-google-fonts/newsreader/600SemiBold";
import { Newsreader_700Bold } from "@expo-google-fonts/newsreader/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Article } from "./article";
import { READ, SAVED, STORIES, TODAY_IDS } from "./data";
import { PageTurn, usePages } from "./pages";
import { Saved } from "./saved";
import { colors } from "./theme";
import { Today } from "./today";

export type Page = "today" | "article" | "saved";

const TODAY = STORIES.filter((story) => TODAY_IDS.includes(story.id));

/** A small daily paper: five stories, an end, and a list for the ones you keep. */
export default function NewsBrief({ start = "today" }: { start?: Page }) {
  const [ready] = useFonts({
    HankenGrotesk_500Medium,
    HankenGrotesk_700Bold,
    Newsreader_400Regular,
    Newsreader_600SemiBold,
    Newsreader_700Bold,
  });
  const { page, way, go, back } = usePages<Page>("today", start);
  const [open, setOpen] = useState(TODAY_IDS[0]);
  const [saved, setSaved] = useState(SAVED);
  const [read, setRead] = useState(READ);
  const [size, setSize] = useState(0);

  if (!ready) return <View style={styles.screen} />;

  const story = STORIES.find((one) => one.id === open) ?? STORIES[0];
  const show = (id: string) => {
    setOpen(id);
    go("article");
  };
  const save = (id: string) =>
    setSaved(saved.includes(id) ? saved.filter((one) => one !== id) : [id, ...saved]);

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "today" && (
          <Today stories={TODAY} read={read} onOpen={show} onSaved={() => go("saved")} />
        )}
        {page === "article" && story && (
          <Article
            story={story}
            saved={saved.includes(story.id)}
            size={size}
            onSize={setSize}
            onSave={() => save(story.id)}
            onRead={() => setRead((now) => (now.includes(story.id) ? now : [...now, story.id]))}
            onBack={back}
          />
        )}
        {page === "saved" && (
          <Saved saved={saved} onOpen={show} onSave={save} onToday={() => go("today")} />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.bone },
});
