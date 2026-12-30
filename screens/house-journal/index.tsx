import { Newsreader_300Light } from "@expo-google-fonts/newsreader/300Light";
import { Newsreader_400Regular } from "@expo-google-fonts/newsreader/400Regular";
import { Newsreader_500Medium } from "@expo-google-fonts/newsreader/500Medium";
import { useFonts } from "expo-font";
import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Contact } from "./contact";
import { HOUSES, VISIT } from "./data";
import { type From, PageView, useAndroidBack } from "./pages";
import { Project } from "./project";
import { Projects } from "./projects";
import { colors } from "./theme";

export type Page = "projects" | "project" | "contact";

export default function HouseJournal({ start = "projects" }: { start?: Page }) {
  const [ready] = useFonts({ Newsreader_300Light, Newsreader_400Regular, Newsreader_500Medium });
  const [view, setView] = useState<{ page: Page; from: From }>({
    page: start || "projects",
    from: 0,
  });
  /** The visit form can be opened from both other pages, and goes back to the one you came from. */
  const [origin, setOrigin] = useState<"projects" | "project">("project");
  const [index, setIndex] = useState(0);
  const [visit, setVisit] = useState(VISIT);
  const [sent, setSent] = useState(false);
  const { page, from } = view;

  const back = useCallback(
    () => setView({ page: page === "contact" ? origin : "projects", from: -1 }),
    [page, origin],
  );
  useAndroidBack(back, page !== "projects");

  const ask = (source: "projects" | "project") => {
    setOrigin(source);
    setSent(false);
    setView({ page: "contact", from: 1 });
  };

  if (!ready) return <View style={styles.screen} />;

  return (
    <View style={styles.screen}>
      <PageView shown={page === "projects"} from={from} keep>
        <Projects
          studio="Studio Ferrow"
          houses={HOUSES}
          onVisit={() => ask("projects")}
          onOpen={(next) => {
            setIndex(next);
            setView({ page: "project", from: 1 });
          }}
        />
      </PageView>
      <PageView shown={page === "project"} from={from}>
        <Project
          houses={HOUSES}
          index={index}
          onIndex={setIndex}
          onBack={back}
          onVisit={() => ask("project")}
        />
      </PageView>
      <PageView shown={page === "contact"} from={from}>
        <Contact
          house={HOUSES[index]}
          visit={visit}
          sent={sent}
          back={origin === "project" ? HOUSES[index].name : "Houses"}
          onVisit={setVisit}
          onSent={setSent}
          onBack={back}
        />
      </PageView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.paper },
});
