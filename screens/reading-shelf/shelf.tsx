import { ArrowRight } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Book, count, where } from "./data";
import { Main } from "./parts";
import { Spine } from "./spine";
import { colors, fonts, tight } from "./theme";

type Props = {
  books: Book[];
  book: Book;
  finished: number;
  onPick: (id: string) => void;
  onOpen: () => void;
  onYear: () => void;
};

const SIDE = 20;

export function Shelf({ books, book, finished, onPick, onOpen, onYear }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const low = height < 640;
  const size = Math.min(width * 0.108, height * 0.056, 46);
  const tallest = Math.min(height * 0.39, 380);
  const pull = low ? 22 : 36;

  // Thickness follows the pages; the row fills the shelf, but no book gets too thin to tap.
  const all = books.reduce((sum, one) => sum + one.pages + 160, 0);
  const room = Math.min(width, 520) - SIDE * 2 - (books.length - 1) * 3;
  const thick = (one: Book) => Math.max(44, ((one.pages + 160) / all) * room);

  const verb = book.page >= book.pages ? "Open again" : book.page > 0 ? "Read on" : "Start reading";

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={[styles.words, { paddingTop: insets.top + (low ? 10 : 22) }]}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.1}
          style={[styles.title, { minHeight: size * 2.3, fontSize: size, lineHeight: size * 1.15 }]}
        >
          {book.title}
        </Text>
        <Text aria-live="polite" style={styles.writer}>
          {book.writer}
          {"\n"}
          <Text style={styles.where}>{where(book)}</Text>
        </Text>
      </View>

      <View style={styles.space} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={[styles.row, { paddingTop: pull + 8 }]}
      >
        <View role="radiogroup" aria-label="Your shelf" style={styles.books}>
          {books.map((one) => (
            <Spine
              key={one.id}
              book={one}
              width={thick(one)}
              height={tallest * one.tall}
              pull={pull}
              out={one.id === book.id}
              onPress={() => onPick(one.id)}
            />
          ))}
        </View>
      </ScrollView>
      <View style={styles.board} />

      <Pressable
        role="button"
        onPress={onYear}
        style={({ pressed }) => [styles.year, pressed && { opacity: 0.6 }]}
      >
        <Text style={styles.yearWord}>{count(finished, "book")} finished this year</Text>
        <ArrowRight size={22} color={colors.onNight} />
      </Pressable>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        <Main label={verb} onPress={onOpen} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: colors.night },
  words: { paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.title, letterSpacing: -0.6, color: colors.onNight },
  writer: {
    ...tight,
    marginTop: 6,
    fontFamily: fonts.medium,
    fontSize: 17,
    lineHeight: 25,
    color: colors.onNight,
  },
  where: { fontFamily: fonts.body, color: colors.onNightMuted },
  space: { flexGrow: 1 },
  row: { minWidth: "100%", justifyContent: "center", paddingHorizontal: SIDE },
  books: { flexDirection: "row", alignItems: "flex-end", gap: 3 },
  board: { height: 10, backgroundColor: colors.nightSoft },
  year: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 60,
    paddingHorizontal: 24,
  },
  yearWord: { ...tight, fontFamily: fonts.medium, fontSize: 17, color: colors.onNight },
  foot: { paddingHorizontal: 24, paddingTop: 4 },
});
