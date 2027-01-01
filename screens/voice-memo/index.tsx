import { IBMPlexMono_400Regular } from "@expo-google-fonts/ibm-plex-mono/400Regular";
import { IBMPlexSans_400Regular } from "@expo-google-fonts/ibm-plex-sans/400Regular";
import { IBMPlexSans_600SemiBold } from "@expo-google-fonts/ibm-plex-sans/600SemiBold";
import { useFonts } from "expo-font";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { NEW_NOTE, NOTES, RATE, readLevel, understood } from "./data";
import { NotePage } from "./note";
import { Notes } from "./notes";
import { PageTurn, usePages } from "./pages";
import { RecordPage } from "./record";
import { colors } from "./theme";

export type Page = "record" | "note" | "notes";
export type Recording = { levels: number[]; marks: number[] };

const EMPTY: Recording = { levels: [], marks: [] };
/** Thirteen seconds are already on tape when the sample opens. */
const STARTED: Recording = {
  levels: Array.from({ length: 134 }, (_, index) => readLevel(index)),
  marks: [114],
};

/** Record a note and mark what matters, read it back, find it again by its words. */
export default function VoiceMemo({ start = "record" }: { start?: Page }) {
  const [ready] = useFonts({
    IBMPlexMono_400Regular,
    IBMPlexSans_400Regular,
    IBMPlexSans_600SemiBold,
  });
  const { page, way, go, back } = usePages<Page>("record", start);
  const [recording, setRecording] = useState(STARTED);
  const [running, setRunning] = useState(false);
  const [notes, setNotes] = useState(NOTES);
  const [open, setOpen] = useState({ id: "shed", at: 26 });

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(
      () =>
        setRecording((now) => ({ ...now, levels: [...now.levels, readLevel(now.levels.length)] })),
      1000 / RATE,
    );
    return () => clearInterval(timer);
  }, [running]);

  if (!ready) return <View style={styles.screen} />;

  const openNote = (id: string, at: number) => {
    setOpen({ id, at });
    go("note");
  };
  const keep = () => {
    const length = recording.levels.length / RATE;
    const id = `new-${notes.length}`;
    const marks = recording.marks.map((index) => index / RATE);
    const sentences = understood(length);
    setRunning(false);
    setNotes([{ ...NEW_NOTE, id, length, sentences, marks, silences: [] }, ...notes]);
    setRecording(EMPTY);
    openNote(id, 0);
  };
  const note = notes.find((one) => one.id === open.id);

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "record" && (
          <RecordPage
            recording={recording}
            running={running}
            count={notes.length}
            onRun={setRunning}
            onMark={() =>
              setRecording({
                ...recording,
                marks: [...recording.marks, recording.levels.length - 1],
              })
            }
            onKeep={keep}
            onNotes={() => {
              setRunning(false);
              go("notes");
            }}
          />
        )}
        {page === "note" && note && (
          <NotePage key={note.id} note={note} at={open.at} onBack={back} />
        )}
        {page === "notes" && (
          <Notes notes={notes} onOpen={openNote} onRecord={() => go("record")} />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.paper },
});
