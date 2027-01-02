import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Detail, type Hit, TIMES } from "./data";
import { Longest } from "./longest";
import { Tabs } from "./parts";
import { inWords, listed, lostOf, sumOf } from "./score";
import { colors, fonts, tight } from "./theme";

type Props = {
  row?: (number | undefined)[];
  details: (Detail | undefined)[];
  longest: Hit;
  booked: string[];
  onBook: (id: string) => void;
  onPage: (page: "hole" | "card" | "round") => void;
};

/** What the round came to: strokes lost, the longest hit, and when you could play again. */
export function RoundPage({ row, details, longest, booked, onBook, onPage }: Props) {
  const insets = useSafeAreaInsets();
  const { strokes, par, holes, over } = sumOf(row);
  const lost = lostOf(row, details);
  const ways = [
    { name: "Putting", list: lost.putts },
    { name: "Before the green", list: lost.long },
    { name: "In the water", list: lost.water },
  ]
    .filter((way) => way.list.length > 0)
    .sort((a, b) => b.list.length - a.list.length);
  const all = ways.reduce((sum, way) => sum + way.list.length, 0);
  const won = lost.won.length;
  const result = over === 0 ? "Level par" : `${Math.abs(over)} ${over > 0 ? "over" : "under"}`;

  return (
    <View style={styles.screen}>
      <Tabs page="round" onPage={onPage} />
      <ScrollView contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 12 }}>
        <View style={styles.part}>
          <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
            {result}
            {"\n"}after {inWords(holes)}
          </Text>
          <Text style={styles.text}>
            {strokes} strokes, par is {par}. Lost {inWords(all)}
            {won > 0 ? `, won ${inWords(won)} back.` : "."}
          </Text>
          <View style={styles.ways}>
            {ways.map((way) => (
              <Way key={way.name} name={way.name} list={way.list} color={colors.red} />
            ))}
            {won > 0 && <Way name="Won back" list={lost.won} color={colors.fairway} />}
          </View>
        </View>

        <Longest hit={longest} />

        <View style={styles.part}>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.heading}>
            Play again at Tern Dunes
          </Text>
          {TIMES.map((time) => {
            const on = booked.includes(time.id);
            return (
              <View key={time.id} style={[styles.time, styles.ruled]}>
                <Text maxFontSizeMultiplier={1.2} style={styles.clock}>
                  {time.time}
                </Text>
                <View style={styles.words}>
                  <Text style={styles.day}>{time.day}</Text>
                  <Text style={styles.note}>
                    {on ? "One place is yours" : `${time.places} places left`}
                  </Text>
                </View>
                <Pressable
                  role="button"
                  aria-pressed={on}
                  aria-label={`${on ? "Booked" : "Book"}, ${time.day} ${time.time}`}
                  onPress={() => onBook(time.id)}
                  style={({ pressed }) => [
                    styles.book,
                    on && { backgroundColor: colors.ink },
                    pressed && { opacity: 0.7 },
                  ]}
                >
                  <Text
                    maxFontSizeMultiplier={1.2}
                    style={[styles.bookWord, on && { color: colors.white }]}
                  >
                    {on ? "Booked" : "Book"}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

/** One red block for each stroke, and the holes it happened on. */
function Way({ name, list, color }: { name: string; list: number[]; color: string }) {
  const holes = [...new Set(list)];
  const blocks = list.map((hole, index) => `${hole}-${index}`);
  return (
    <View style={[styles.way, styles.ruled]}>
      <View style={styles.words}>
        <Text style={styles.day}>{name}</Text>
        <Text style={styles.note}>
          {holes.length > 1 ? "Holes" : "Hole"} {listed(holes)}
        </Text>
      </View>
      <View aria-hidden style={styles.blocks}>
        {blocks.map((key) => (
          <View key={key} style={[styles.block, { backgroundColor: color }]} />
        ))}
      </View>
      <Text maxFontSizeMultiplier={1.2} style={styles.count}>
        {list.length}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  part: { paddingHorizontal: 20 },
  title: {
    ...tight,
    paddingTop: 12,
    fontFamily: fonts.heavy,
    fontSize: 72,
    lineHeight: 68,
    letterSpacing: -1,
    color: colors.ink,
  },
  text: {
    ...tight,
    paddingTop: 10,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.muted,
  },
  ways: { paddingTop: 18, paddingBottom: 24 },
  ruled: { borderTopWidth: 1, borderTopColor: colors.line },
  way: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 64, paddingVertical: 8 },
  words: { flex: 1, gap: 1 },
  day: { ...tight, fontFamily: fonts.strong, fontSize: 17, lineHeight: 23, color: colors.ink },
  note: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.muted },
  blocks: { flexShrink: 1, flexDirection: "row", flexWrap: "wrap", gap: 4 },
  block: { width: 18, height: 30, borderRadius: 3 },
  count: {
    ...tight,
    minWidth: 24,
    fontFamily: fonts.heavy,
    fontSize: 34,
    lineHeight: 40,
    textAlign: "right",
    color: colors.ink,
  },
  heading: {
    ...tight,
    paddingTop: 28,
    paddingBottom: 12,
    fontFamily: fonts.heavy,
    fontSize: 32,
    lineHeight: 36,
    color: colors.ink,
  },
  time: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 72, paddingVertical: 8 },
  clock: {
    ...tight,
    minWidth: 68,
    fontFamily: fonts.heavy,
    fontSize: 30,
    lineHeight: 36,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  book: {
    minWidth: 84,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 6,
  },
  bookWord: { ...tight, fontFamily: fonts.narrow, fontSize: 19, lineHeight: 24, color: colors.ink },
});
