import { Outfit_400Regular } from "@expo-google-fonts/outfit/400Regular";
import { Outfit_500Medium } from "@expo-google-fonts/outfit/500Medium";
import { Outfit_600SemiBold } from "@expo-google-fonts/outfit/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Add } from "./add";
import { BLOCKS, type Block, DRAFT, type Draft, freeHour, TODAY } from "./data";
import { Day } from "./day";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";

export type Page = "day" | "add";

/** A day as blocks as tall as their time, and a ring of 24 hours to set a new one. */
export default function DayDial({ start = "day" }: { start?: Page }) {
  const [ready] = useFonts({ Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold });
  const { page, way, go } = usePages<Page>("day", start);
  const [blocks, setBlocks] = useState(BLOCKS);
  const [day, setDay] = useState(TODAY);
  /** The new block you were writing stays when you go back to look at the day. */
  const [fresh, setFresh] = useState<Draft | null>(DRAFT);
  const [draft, setDraft] = useState<Draft>(DRAFT);
  const [landed, setLanded] = useState<string>();

  if (!ready) return <GestureHandlerRootView style={styles.screen} />;

  const today = blocks.filter((block) => block.day === day).sort((a, b) => a.from - b.from);
  const open = (block?: Block) => {
    setDraft(block ?? fresh ?? { name: "", ...freeHour(today) });
    go("add");
  };
  const change = (next: Draft) => {
    setDraft(next);
    if (!next.id) setFresh(next);
  };
  const save = () => {
    const id = draft.id ?? `new${blocks.length}`;
    const old = blocks.find((block) => block.id === id);
    const name = draft.name.trim();
    const block: Block = { ...draft, id, name, day, tone: old?.tone ?? "white" };
    setBlocks([...blocks.filter((other) => other.id !== id), block]);
    if (!draft.id) setFresh(null);
    setLanded(id);
    go("day");
  };
  const remove = () => {
    setBlocks(blocks.filter((block) => block.id !== draft.id));
    go("day");
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "day" ? (
          <Day
            day={day}
            blocks={today}
            landed={landed}
            onDay={(next) => {
              setDay(next);
              setLanded(undefined);
              // A time that was free on one day may be taken on the next.
              if (!fresh?.name) setFresh(null);
            }}
            onOpen={open}
          />
        ) : (
          <Add
            day={day}
            blocks={today}
            draft={draft}
            onChange={change}
            onSave={save}
            onRemove={remove}
            onBack={() => go("day")}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.pink },
});
