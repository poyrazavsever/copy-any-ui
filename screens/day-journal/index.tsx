import { InstrumentSans_500Medium } from "@expo-google-fonts/instrument-sans/500Medium";
import { InstrumentSans_600SemiBold } from "@expo-google-fonts/instrument-sans/600SemiBold";
import { Newsreader_400Regular } from "@expo-google-fonts/newsreader/400Regular";
import { Newsreader_500Medium } from "@expo-google-fonts/newsreader/500Medium";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { type Draft, ENTRIES, type Entry, SAMPLE, TODAY } from "./data";
import { Days } from "./days";
import { Month } from "./month";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Write } from "./write";

export type Page = "days" | "write" | "month";

const BLANK: Draft = { day: TODAY, sign: null, text: "" };

/** Journal: your days as a list, one day to write, and the month as weather. */
export default function DayJournal({ start = "days" }: { start?: Page }) {
  const [ready] = useFonts({
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
    Newsreader_400Regular,
    Newsreader_500Medium,
  });
  const { page, way, go, back } = usePages<Page>("days", start);
  const [entries, setEntries] = useState(ENTRIES);
  const [draft, setDraft] = useState<Draft>(start === "write" ? SAMPLE : BLANK);

  if (!ready) return <View style={styles.screen} />;

  const open = (next: Draft) => {
    setDraft(next);
    go("write");
  };
  const rest = entries.filter((one) => one.day !== draft.day);
  const save = (entry: Entry) => {
    setEntries([...rest, entry].sort((a, b) => b.day - a.day));
    back();
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "days" && (
          <Days
            entries={entries}
            onWrite={() => open(BLANK)}
            onOpen={open}
            onMonth={() => go("month")}
          />
        )}
        {page === "write" && (
          <Write
            first={draft}
            old={rest.length < entries.length}
            onSave={save}
            onRemove={() => {
              setEntries(rest);
              back();
            }}
            onBack={back}
          />
        )}
        {page === "month" && (
          <Month entries={entries} onOpen={open} onWrite={() => open(BLANK)} onBack={back} />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.chalk },
});
