import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
import { Inter_800ExtraBold } from "@expo-google-fonts/inter/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import type { AllergenId } from "./allergens";
import { judge, readLabel } from "./check";
import { MINE, PACKETS, type Packet } from "./data";
import { LabelPage } from "./label";
import { MinePage } from "./mine";
import { PageTurn, usePages } from "./pages";
import { Tabs } from "./parts";
import { PastePage } from "./paste";
import { ShelfPage } from "./shelf";
import { colors } from "./theme";

export type Page = "label" | "mine" | "shelf";

/** Checks a pasted ingredients list against the allergens you avoid, and keeps what you checked. */
export default function LabelCheck({ start = "label" }: { start?: Page }) {
  const [ready] = useFonts({ Inter_500Medium, Inter_700Bold, Inter_800ExtraBold });
  // The shelf and your list are tabs: only the label lies behind them.
  const { page, way, go, back } = usePages<Page | "paste">(
    start === "shelf" ? ["label", "shelf"] : ["label", "mine"],
    start,
  );
  const [mine, setMine] = useState(MINE);
  const [packets, setPackets] = useState(PACKETS);
  const [open, setOpen] = useState(PACKETS[0]?.id);
  const [fresh, setFresh] = useState(false);
  const [gone, setGone] = useState<{ packet: Packet; at: number }>();

  if (!ready) return <View style={styles.screen} />;

  const packet = packets.find((one) => one.id === open) ?? packets[0];
  const shelf = packets.map((one) => ({ packet: one, verdict: judge(readLabel(one.text), mine) }));

  const show = (id: string) => {
    setOpen(id);
    setFresh(true);
    setGone(undefined);
    go("label");
  };
  const toggle = (id: AllergenId) =>
    setMine((now) => (now.includes(id) ? now.filter((other) => other !== id) : [...now, id]));
  const check = (name: string, text: string) => {
    const id = `${name}-${packets.length}-${text.length}`;
    const same = packets.find((one) => one.name === name && one.text === text);
    if (!same) setPackets([{ id, name, text, kind: "bag", colour: colors.plum }, ...packets]);
    show(same?.id ?? id);
  };
  const remove = () => {
    if (!packet) return;
    setGone({ packet, at: packets.indexOf(packet) });
    setPackets(packets.filter((one) => one !== packet));
    go("shelf");
  };
  const undo = () => {
    if (gone) setPackets([...packets.slice(0, gone.at), gone.packet, ...packets.slice(gone.at)]);
    setGone(undefined);
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "label" && (
          <LabelPage
            packet={packet}
            mine={mine}
            fresh={fresh}
            onPaste={() => go("paste")}
            onRemove={remove}
          />
        )}
        {page === "mine" && (
          <MinePage
            mine={mine}
            out={shelf.filter((one) => !one.verdict.fine).length}
            packets={packets.length}
            onToggle={toggle}
          />
        )}
        {page === "shelf" && (
          <ShelfPage
            shelf={shelf}
            checked={mine.length > 0}
            gone={gone?.packet}
            onUndo={undo}
            onOpen={show}
            onPaste={() => go("paste")}
          />
        )}
        {page === "paste" && <PastePage onCheck={check} onClose={back} />}
      </PageTurn>
      {page !== "paste" && (
        <Tabs
          page={page}
          onPage={(to) => {
            setFresh(false);
            setGone(undefined);
            go(to);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.paper },
});
