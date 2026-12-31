import { Trash2 } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Band } from "./band";
import { clock, type Entry, endOf, long, many, sums } from "./data";
import { Mark, Tabs } from "./parts";
import { day, fonts, things, tight } from "./theme";

type Props = {
  name: string;
  entries: Entry[];
  now: number;
  onRemove: (id: string) => void;
  onOpen: (page: "now" | "day" | "week") => void;
};

const say = (entry: Entry, now: number) => {
  if (entry.kind === "nappy") return "Nappy";
  if (entry.kind === "feed") return `${entry.side}, ${long(entry.long ?? 0)}`;
  return entry.long === undefined ? "Asleep now" : `Slept ${long(endOf(entry, now) - entry.at)}`;
};

/** Six to six as one band. Edit turns it into a list, where a wrong entry can go. */
export function DayPage({ name, entries, now, onRemove, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [edit, setEdit] = useState(false);
  const { slept, feeds, nappies } = sums(entries, now);
  const newest = [...entries].sort((a, b) => b.at - a.at);
  // The whole day on one page where the phone is tall enough; it scrolls where it is not.
  const room = height - insets.top - insets.bottom - 176;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 12 }]}>
        <View style={styles.head}>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
            {name}
          </Text>
          <Pressable
            role="button"
            onPress={() => setEdit(!edit)}
            style={({ pressed }) => [styles.edit, pressed && { opacity: 0.5 }]}
          >
            <Text style={styles.editWord}>{edit ? "Done" : "Edit"}</Text>
          </Pressable>
        </View>
        <Text style={styles.sum}>
          <Text style={{ color: things.sleep.strong }}>{long(slept)} asleep</Text>
          {", "}
          <Text style={{ color: "#B54B18" }}>{many(feeds, "feed", "feeds")}</Text>
          {", "}
          <Text style={{ color: "#7A5C10" }}>{many(nappies, "nappy", "nappies")}</Text>
        </Text>

        {edit ? (
          newest.map((entry) => (
            <View key={entry.id} style={styles.row}>
              <Mark kind={entry.kind} size={24} color={things[entry.kind].strong} />
              <Text style={styles.time}>{clock(entry.at)}</Text>
              <Text style={styles.what}>{say(entry, now)}</Text>
              <Pressable
                role="button"
                aria-label={`Remove ${say(entry, now)} at ${clock(entry.at)}`}
                onPress={() => onRemove(entry.id)}
                style={({ pressed }) => [styles.bin, pressed && { opacity: 0.5 }]}
              >
                <Trash2 size={21} strokeWidth={2} color={day.quiet} />
              </Pressable>
            </View>
          ))
        ) : (
          <Band entries={entries} now={now} height={Math.max(room, 24 * 22)} />
        )}
      </ScrollView>
      <Tabs page="day" onOpen={onOpen} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: day.ground },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 16 },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { ...tight, fontFamily: fonts.bold, fontSize: 40, lineHeight: 48, color: day.ink },
  edit: { minWidth: 48, minHeight: 48, alignItems: "flex-end", justifyContent: "center" },
  editWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: day.ink },
  sum: {
    ...tight,
    marginBottom: 24,
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 26,
    color: day.quiet,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 56,
    borderBottomWidth: 1,
    borderBottomColor: day.band,
  },
  time: { ...tight, width: 58, fontFamily: fonts.bold, fontSize: 18, color: day.ink },
  what: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 17, color: day.ink },
  bin: { width: 48, height: 48, marginRight: -12, alignItems: "center", justifyContent: "center" },
});
