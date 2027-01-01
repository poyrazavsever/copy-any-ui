import { NunitoSans_600SemiBold } from "@expo-google-fonts/nunito-sans/600SemiBold";
import { NunitoSans_800ExtraBold } from "@expo-google-fonts/nunito-sans/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { DRAFT, HOME, NOTES } from "./data";
import { Note } from "./note";
import { PageTurn, usePages } from "./pages";
import { Street } from "./street";
import { colors } from "./theme";
import { Write } from "./write";

export type Page = "street" | "note" | "write";

/** The street as a row of houses: a light in a window means there is a new note from that house. */
export default function StreetBoard({ start = "street" }: { start?: Page }) {
  const [ready] = useFonts({ NunitoSans_600SemiBold, NunitoSans_800ExtraBold });
  const { page, way, go, back } = usePages<Page>("street", start);
  const [notes, setNotes] = useState(NOTES);
  const [openId, setOpenId] = useState(NOTES[0]?.id ?? 0);
  const [helping, setHelping] = useState<number[]>([]);
  const [draft, setDraft] = useState(DRAFT);
  if (!ready) return <View style={styles.screen} />;

  const open = notes.find((note) => note.id === openId);

  const post = () => {
    setNotes([
      {
        id: Math.max(0, ...notes.map((note) => note.id)) + 1,
        kind: draft.kind,
        title: draft.text.trim(),
        name: "You",
        house: HOME,
        when: "Just now",
        seen: false,
        replies: [],
      },
      ...notes,
    ]);
    setDraft({ ...draft, text: "" });
    back();
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "street" && (
          <Street
            notes={notes}
            onOpen={(id) => {
              setOpenId(id);
              // Read notes put the light out.
              setNotes(notes.map((note) => (note.id === id ? { ...note, seen: true } : note)));
              go("note");
            }}
            onWrite={() => go("write")}
          />
        )}
        {page === "note" && open && (
          <Note
            note={open}
            helping={helping.includes(open.id)}
            onHelp={() =>
              setHelping(
                helping.includes(open.id)
                  ? helping.filter((id) => id !== open.id)
                  : [...helping, open.id],
              )
            }
            onBack={back}
          />
        )}
        {page === "write" && <Write draft={draft} onDraft={setDraft} onPost={post} onBack={back} />}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.paper },
});
