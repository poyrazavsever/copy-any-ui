import { ArrowLeft, Check, X } from "lucide-react-native";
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
import { Cover } from "./cover";
import { BOOKS, waiting } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  words: string;
  inOnly: boolean;
  held: number[];
  onWords: (words: string) => void;
  onInOnly: (on: boolean) => void;
  onOpen: (id: number) => void;
  onBack: () => void;
};

/** Ten covers, two to a row, each with the one thing you need to know: where it is. */
export function Find({ words, inOnly, held, onWords, onInOnly, onOpen, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const look = words.trim().toLowerCase();
  const found = BOOKS.filter(
    (book) =>
      (!inOnly || book.shelf !== null) &&
      `${book.title} ${book.author}`.toLowerCase().includes(look),
  );

  return (
    <View style={[styles.page, { paddingTop: insets.top + 8 }]}>
      <View style={styles.bar}>
        <Pressable role="button" aria-label="Back" onPress={onBack} style={styles.icon}>
          <ArrowLeft size={26} strokeWidth={2.2} color={colors.ink} />
        </Pressable>
        <TextInput
          aria-label="Search by title or writer"
          placeholder="Title or writer"
          placeholderTextColor={colors.muted}
          maxFontSizeMultiplier={1.2}
          autoCorrect={false}
          returnKeyType="search"
          value={words}
          onChangeText={onWords}
          style={styles.input}
        />
        {words !== "" && (
          <Pressable
            role="button"
            aria-label="Clear the search"
            onPress={() => onWords("")}
            style={styles.clear}
          >
            <X size={22} strokeWidth={2.4} color={colors.ink} />
          </Pressable>
        )}
      </View>
      <Pressable
        role="checkbox"
        aria-checked={inOnly}
        onPress={() => onInOnly(!inOnly)}
        style={styles.only}
      >
        <View style={[styles.box, inOnly && { backgroundColor: colors.oxblood }]}>
          {inOnly && <Check size={17} strokeWidth={3.5} color={colors.white} />}
        </View>
        <Text maxFontSizeMultiplier={1.2} style={styles.onlyText}>
          Only what is on the shelf
        </Text>
      </Pressable>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.books, { paddingBottom: insets.bottom + 24 }]}
      >
        {found.map((book) => {
          const where = held.includes(book.id)
            ? "On hold for you"
            : (book.shelf ?? waiting(book.ahead));
          return (
            <Pressable
              key={book.id}
              role="button"
              aria-label={`${book.title} by ${book.author}. ${where}`}
              onPress={() => onOpen(book.id)}
              style={({ pressed }) => [pressed && { opacity: 0.75 }]}
            >
              <Cover book={book} width={(width - 56) / 2} />
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.where, book.shelf === null && { color: colors.oxblood }]}
              >
                {where}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.author}>
                {book.author}
              </Text>
            </Pressable>
          );
        })}
        {found.length === 0 && (
          <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.none}>
            We have nothing like that{inOnly ? " on the shelf today" : ""}. Try one word of the
            title.
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  bar: { flexDirection: "row", alignItems: "center", paddingLeft: 8, paddingRight: 20 },
  icon: { width: 48, height: 52, alignItems: "center", justifyContent: "center" },
  input: {
    ...tight,
    flex: 1,
    minWidth: 0,
    height: 52,
    paddingLeft: 16,
    paddingRight: 48,
    borderRadius: 8,
    fontFamily: fonts.strong,
    fontSize: 18,
    color: colors.ink,
    backgroundColor: colors.white,
  },
  clear: {
    position: "absolute",
    right: 22,
    width: 48,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  only: {
    alignSelf: "flex-start",
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginLeft: 20,
  },
  box: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 5,
    borderWidth: 2,
    borderColor: colors.oxblood,
  },
  onlyText: { ...tight, fontFamily: fonts.body, fontSize: 17, color: colors.ink },
  books: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: 16,
    rowGap: 24,
    paddingHorizontal: 20,
    paddingTop: 6,
  },
  where: {
    ...tight,
    paddingTop: 11,
    fontFamily: fonts.strong,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
  },
  author: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  none: {
    ...tight,
    paddingTop: 20,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.ink,
  },
});
