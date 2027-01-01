import { Search, X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, type Note, noteLevels, type Sentence } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  notes: Note[];
  onOpen: (id: string, at: number) => void;
  onRecord: () => void;
};

/** All notes, each as long as it lasts. Search looks in what was said, not only in the titles. */
export function Notes({ notes, onOpen, onRecord }: Props) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const wanted = query.trim().toLowerCase();
  const longest = Math.max(...notes.map((one) => one.length));
  const found = notes
    .map((note) => ({
      note,
      hit: wanted
        ? note.sentences.find((one) => one.words.toLowerCase().includes(wanted))
        : undefined,
    }))
    .filter(({ note, hit }) => !wanted || hit || note.title.toLowerCase().includes(wanted));

  return (
    <View style={[styles.page, { paddingTop: insets.top + 12 }]}>
      <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
        Notes
      </Text>
      <View style={styles.search}>
        <Search size={20} strokeWidth={2} color={colors.muted} />
        <TextInput
          aria-label="Search in the words"
          placeholder="A word you said"
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          maxFontSizeMultiplier={1.2}
          selectionColor={colors.red}
          style={styles.input}
        />
        {query !== "" && (
          <Pressable
            role="button"
            aria-label="Clear the search"
            onPress={() => setQuery("")}
            style={styles.clear}
          >
            <X size={20} strokeWidth={2} color={colors.ink} />
          </Pressable>
        )}
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.list}>
        {found.map(({ note, hit }) => (
          <Pressable
            key={note.id}
            role="button"
            aria-label={`${note.title}, ${note.when}, ${clock(note.length)}`}
            onPress={() => onOpen(note.id, hit?.at ?? 0)}
            style={({ pressed }) => [styles.note, pressed && { opacity: 0.55 }]}
          >
            <View style={styles.head}>
              <Text maxFontSizeMultiplier={1.3} style={styles.name}>
                {note.title}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.length}>
                {clock(note.length)}
              </Text>
            </View>
            {hit ? (
              <Hit hit={hit} wanted={wanted} />
            ) : (
              <Mini note={note} part={note.length / longest} />
            )}
          </Pressable>
        ))}
        {found.length === 0 && (
          <Text maxFontSizeMultiplier={1.3} style={styles.none}>
            {`Nobody said “${query.trim()}”.`}
          </Text>
        )}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        <Pressable
          role="button"
          onPress={onRecord}
          style={({ pressed }) => [styles.record, pressed && { opacity: 0.85 }]}
        >
          <View style={styles.dot} />
          <Text maxFontSizeMultiplier={1.2} style={styles.recordWord}>
            Record
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

/** The sentence with the word in it, and the word in red. */
function Hit({ hit, wanted }: { hit: Sentence; wanted: string }) {
  const from = hit.words.toLowerCase().indexOf(wanted);
  return (
    <Text maxFontSizeMultiplier={1.3} style={styles.hit}>
      <Text style={styles.at}>{`${clock(hit.at)}  `}</Text>
      {hit.words.slice(0, from)}
      <Text style={{ color: colors.red, fontFamily: fonts.strong }}>
        {hit.words.slice(from, from + wanted.length)}
      </Text>
      {hit.words.slice(from + wanted.length)}
    </Text>
  );
}

function Mini({ note, part }: { note: Note; part: number }) {
  return (
    <View style={[styles.mini, { width: `${part * 100}%` }]}>
      {noteLevels(note).map(({ level }, index) => {
        const red = note.marks.some((mark) => mark >= index * 2 && mark < index * 2 + 2);
        return (
          <View
            // biome-ignore lint/suspicious/noArrayIndexKey: a bar is its place in time.
            key={index}
            style={[
              styles.bar,
              { height: red ? 24 : Math.max(3, level * 24) },
              red && { backgroundColor: colors.red },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  title: {
    ...tight,
    paddingHorizontal: 20,
    fontFamily: fonts.strong,
    fontSize: 38,
    lineHeight: 46,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  search: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
    marginHorizontal: 20,
    paddingLeft: 14,
    backgroundColor: colors.white,
    borderRadius: 10,
  },
  input: {
    ...tight,
    flex: 1,
    minWidth: 0,
    minHeight: 52,
    fontFamily: fonts.body,
    fontSize: 18,
    color: colors.ink,
  },
  clear: { width: 48, height: 52, alignItems: "center", justifyContent: "center" },
  list: { flexGrow: 1, paddingTop: 8, paddingHorizontal: 20, paddingBottom: 12 },
  note: { minHeight: 74, justifyContent: "center", gap: 7, paddingVertical: 9 },
  head: { flexDirection: "row", alignItems: "baseline", gap: 12 },
  name: {
    ...tight,
    flex: 1,
    fontFamily: fonts.strong,
    fontSize: 18,
    lineHeight: 24,
    color: colors.ink,
  },
  length: { ...tight, fontFamily: fonts.figures, fontSize: 16, color: colors.muted },
  mini: { height: 24, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  bar: { width: 3, backgroundColor: colors.ink, borderRadius: 1.5 },
  hit: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 26, color: colors.ink },
  at: { fontFamily: fonts.figures, fontSize: 15, color: colors.muted },
  none: { ...tight, marginTop: 24, fontFamily: fonts.body, fontSize: 18, color: colors.muted },
  foot: { paddingTop: 8, paddingHorizontal: 20 },
  record: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    backgroundColor: colors.ink,
    borderRadius: 10,
  },
  dot: { width: 18, height: 18, backgroundColor: "#FF5A48", borderRadius: 9 },
  recordWord: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.white },
});
