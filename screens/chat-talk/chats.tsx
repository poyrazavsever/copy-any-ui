import { BellOff, Search, X } from "lucide-react-native";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { inShort, type Message, type Person } from "./data";
import { Face, IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  people: Person[];
  threads: Record<string, Message[]>;
  typing: string[];
  onOpen: (id: string) => void;
};

/** The people you write to most stand on top, everybody else is a calm list. */
export function Chats({ people, threads, typing, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [search, setSearch] = useState<string | null>(null);
  const wanted = (search ?? "").trim().toLowerCase();
  const found = people.filter((one) => one.name.toLowerCase().includes(wanted));
  const pinned = wanted ? [] : people.filter((one) => one.pinned);
  const rest = wanted ? found : people.filter((one) => !one.pinned);
  const tile = (width - 40 - 20) / 3;

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20 }}
    >
      <View style={styles.top}>
        {search === null ? (
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
            Chats
          </Text>
        ) : (
          <TextInput
            autoFocus
            aria-label="Search people"
            value={search}
            onChangeText={setSearch}
            placeholder="Who?"
            placeholderTextColor={colors.muted}
            autoCorrect={false}
            maxFontSizeMultiplier={1.2}
            style={[styles.title, styles.search]}
          />
        )}
        <IconButton
          icon={search === null ? Search : X}
          label={search === null ? "Search" : "Close search"}
          onPress={() => setSearch(search === null ? "" : null)}
        />
      </View>

      {pinned.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pinned}
        >
          {pinned.map((one) => (
            <Pressable
              key={one.id}
              role="button"
              aria-label={`${one.name}${one.unread ? `, ${one.unread} new` : ""}`}
              onPress={() => onOpen(one.id)}
              style={({ pressed }) => [{ width: tile }, pressed && { opacity: 0.75 }]}
            >
              <Face person={one} size={tile} style={{ height: tile * 1.3, borderRadius: 26 }} />
              <View style={styles.under}>
                <Text numberOfLines={1} maxFontSizeMultiplier={1.3} style={styles.pinnedName}>
                  {one.name}
                </Text>
                {typing.includes(one.id) ? <Text style={styles.count}>…</Text> : null}
                {one.unread > 0 && <Count unread={one.unread} />}
              </View>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {rest.map((one) => {
        const last = threads[one.id]?.at(-1);
        const line = last ? `${last.mine ? "You: " : ""}${inShort(last)}` : "No messages yet";
        return (
          <Pressable
            key={one.id}
            role="button"
            aria-label={`${one.name}, ${line}${one.unread ? `, ${one.unread} new` : ""}`}
            onPress={() => onOpen(one.id)}
            style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.sand }]}
          >
            <Face person={one} size={56} style={styles.small} />
            <View style={styles.words}>
              <View style={styles.nameRow}>
                <Text numberOfLines={1} style={styles.name}>
                  {one.name}
                </Text>
                {one.muted && <BellOff size={15} strokeWidth={2.2} color={colors.muted} />}
              </View>
              <Text numberOfLines={1} style={[styles.line, one.unread > 0 && styles.lineNew]}>
                {typing.includes(one.id) ? "Typing…" : line}
              </Text>
            </View>
            <View style={styles.side}>
              <Text maxFontSizeMultiplier={1.3} style={styles.time}>
                {last?.time}
              </Text>
              {one.unread > 0 && <Count unread={one.unread} />}
            </View>
          </Pressable>
        );
      })}
      {wanted !== "" && found.length === 0 && (
        <Text style={styles.nobody}>Nobody called “{search?.trim()}” here.</Text>
      )}
    </ScrollView>
  );
}

function Count({ unread }: { unread: number }) {
  return (
    <View style={styles.countBox}>
      <Text maxFontSizeMultiplier={1.2} style={styles.count}>
        {unread}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", paddingLeft: 20, paddingRight: 10, gap: 8 },
  title: {
    ...tight,
    flex: 1,
    fontFamily: fonts.heavy,
    fontSize: 38,
    lineHeight: 46,
    letterSpacing: -1,
    color: colors.teal,
  },
  search: { minWidth: 0, height: 52, paddingVertical: 0 },
  pinned: { paddingHorizontal: 20, gap: 10, paddingTop: 16, paddingBottom: 14 },
  under: { flexDirection: "row", alignItems: "center", gap: 6, height: 38, paddingLeft: 4 },
  pinnedName: { ...tight, flexShrink: 1, fontFamily: fonts.bold, fontSize: 16, color: colors.teal },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 78,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  small: { width: 56, height: 56, borderRadius: 28 },
  words: { flex: 1, gap: 3 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  name: { ...tight, flexShrink: 1, fontFamily: fonts.bold, fontSize: 17, color: colors.teal },
  line: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  lineNew: { fontFamily: fonts.bold, color: colors.teal },
  side: { alignItems: "flex-end", alignSelf: "stretch", gap: 5, paddingTop: 8 },
  time: { ...tight, fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  countBox: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.tangerine,
  },
  count: { ...tight, fontFamily: fonts.heavy, fontSize: 13, color: colors.teal },
  nobody: { ...tight, padding: 20, fontFamily: fonts.body, fontSize: 16, color: colors.muted },
});
