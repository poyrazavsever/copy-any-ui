import { Plus } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { names, reason, type Verdict } from "./check";
import type { Packet } from "./data";
import { inkOn, PacketShape } from "./packet";
import { IconButton, Sign } from "./parts";
import { colors, fonts, tight } from "./theme";

export type Judged = { packet: Packet; verdict: Verdict };

type Props = {
  shelf: Judged[];
  /** False when nothing is chosen under Mine: then no packet can be called fine. */
  checked: boolean;
  /** The packet just taken off, while it can still come back. */
  gone?: Packet;
  onUndo: () => void;
  onOpen: (id: string) => void;
  onPaste: () => void;
};

export function ShelfPage({ shelf, checked, gone, onUndo, onOpen, onPaste }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.1, 44);
  const tall = Math.round(Math.min(184, Math.max(140, height * 0.2)));
  const fine = shelf.filter((one) => one.verdict.fine);
  const out = shelf.filter((one) => !one.verdict.fine);
  const title = checked ? `Nothing in ${fine.length} of ${shelf.length}` : "Not checked yet";

  return (
    <ScrollView
      contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.head}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.2}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.14 }]}
        >
          {shelf.length ? title : "Nothing here yet"}
        </Text>
        <IconButton icon={Plus} label="Paste a label" onPress={onPaste} />
      </View>
      <Text style={styles.always}>
        {checked ? "Always read the packet itself." : "First choose what you avoid, under Mine."}
      </Text>
      {gone && (
        <View aria-live="polite" style={styles.gone}>
          <Text style={styles.goneWord}>Off the shelf: {gone.name}</Text>
          <Pressable role="button" onPress={onUndo} style={styles.undo}>
            <Text style={styles.undoWord}>Undo</Text>
          </Pressable>
        </View>
      )}
      <Group
        title={checked ? "Nothing found" : "All packets"}
        sign={checked}
        all={fine}
        tall={tall}
        onOpen={onOpen}
      />
      <Group title="Not for you" sign all={out} tall={tall} onOpen={onOpen} />
    </ScrollView>
  );
}

type GroupProps = {
  title: string;
  sign: boolean;
  all: Judged[];
  tall: number;
  onOpen: (id: string) => void;
};

/** One verdict: its packets stand three to a board. */
function Group({ title, sign, all, tall, onOpen }: GroupProps) {
  const first = all[0];
  if (!first) return null;
  const boards = Array.from({ length: Math.ceil(all.length / 3) }, (_, i) =>
    all.slice(i * 3, i * 3 + 3),
  );
  return (
    <View style={styles.group}>
      <View style={styles.groupHead}>
        {sign && <Sign fine={first.verdict.fine} size={26} />}
        <Text role="heading" aria-level={2} style={styles.groupTitle}>
          {title}
        </Text>
        <Text style={styles.groupTitle}>{all.length}</Text>
      </View>
      {boards.map((board) => (
        <View key={board[0]?.packet.id} style={styles.boardRow}>
          <View aria-hidden style={[styles.board, { top: tall }]} />
          {board.map((one) => (
            <OnShelf key={one.packet.id} one={one} tall={tall} onOpen={onOpen} />
          ))}
          {board.length < 2 && <View style={styles.slot} />}
          {board.length < 3 && <View style={styles.slot} />}
        </View>
      ))}
    </View>
  );
}

type OnShelfProps = { one: Judged; tall: number; onOpen: (id: string) => void };

function OnShelf({ one, tall, onOpen }: OnShelfProps) {
  const { packet, verdict } = one;
  const found = names([...verdict.has, ...verdict.may]);
  const high = Math.round(tall * HEIGHTS[packet.kind]);
  return (
    <Pressable
      role="button"
      aria-label={verdict.fine ? packet.name : `${packet.name}. ${reason(verdict)}`}
      onPress={() => onOpen(packet.id)}
      style={({ pressed }) => [styles.slot, pressed && { opacity: 0.7 }]}
    >
      <View style={[styles.stand, { height: high, marginTop: tall - high }]}>
        <PacketShape kind={packet.kind} colour={packet.colour} scale={0.55}>
          <Text
            maxFontSizeMultiplier={1.1}
            numberOfLines={4}
            style={[styles.name, { color: inkOn(packet.colour) }]}
          >
            {packet.name}
          </Text>
        </PacketShape>
      </View>
      {found !== "" && (
        <Text style={styles.found}>{found.charAt(0).toUpperCase() + found.slice(1)}</Text>
      )}
    </Pressable>
  );
}

/** How much of the space above a board each kind takes. */
const HEIGHTS = { bag: 0.94, box: 1, jar: 0.82 };

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 24 },
  head: { flexDirection: "row", alignItems: "center", marginRight: -10 },
  title: { ...tight, flex: 1, fontFamily: fonts.display, letterSpacing: -1.6, color: colors.ink },
  always: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.muted },
  gone: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    paddingLeft: 14,
    backgroundColor: colors.pale,
    borderRadius: 10,
  },
  goneWord: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.ink },
  undo: { minWidth: 64, minHeight: 48, alignItems: "center", justifyContent: "center" },
  undoWord: { ...tight, fontFamily: fonts.strong, fontSize: 15, color: colors.currant },
  group: { marginTop: 24 },
  groupHead: { flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 14 },
  groupTitle: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 20,
    lineHeight: 26,
    color: colors.ink,
  },
  boardRow: { flexDirection: "row", gap: 12, marginBottom: 10 },
  board: {
    position: "absolute",

    left: -20,
    right: -20,
    height: 10,
    backgroundColor: colors.ink,
  },
  slot: { flex: 1 },
  stand: { marginBottom: 10 },
  name: {
    ...tight,
    paddingHorizontal: 9,
    paddingTop: 11,
    fontFamily: fonts.strong,
    fontSize: 15,
    lineHeight: 18,
    letterSpacing: -0.4,
  },
  found: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.strong,
    fontSize: 14,
    lineHeight: 19,
    color: colors.red,
  },
});
