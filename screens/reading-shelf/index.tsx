import { DMSans_400Regular } from "@expo-google-fonts/dm-sans/400Regular";
import { DMSans_500Medium } from "@expo-google-fonts/dm-sans/500Medium";
import { DMSans_600SemiBold } from "@expo-google-fonts/dm-sans/600SemiBold";
import { YoungSerif_400Regular } from "@expo-google-fonts/young-serif/400Regular";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BookPage, type Session } from "./book";
import { BOOKS, OPEN, READS, TODAY } from "./data";
import { PageTurn, usePages } from "./pages";
import { Shelf } from "./shelf";
import { colors } from "./theme";
import { YearPage } from "./year";

export type Page = "shelf" | "book" | "year";

/** Reading tracker: your shelf, the page you are on, and the books of the year. */
export default function ReadingShelf({ start = "shelf" }: { start?: Page }) {
  const [ready] = useFonts({
    YoungSerif_400Regular,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
  });
  const { page, way, go } = usePages<Page>("shelf", start);
  const [books, setBooks] = useState(BOOKS);
  const [reads, setReads] = useState(READS);
  const [open, setOpen] = useState(OPEN);
  const [minutes, setMinutes] = useState(TODAY.minutes);

  if (!ready) return <View style={styles.screen} />;

  const book = books.find((one) => one.id === open) ?? books[0];

  const save = (session: Session) => {
    if (!book) return;
    const { page: at, note } = session;
    setBooks(books.map((one) => (one.id === book.id ? { ...one, page: at, note } : one)));
    setMinutes(session.minutes);
    const { title, writer, pages } = book;
    if (at === pages && book.page < pages)
      setReads([...reads, { title, writer, pages, month: TODAY.month }]);
    go("shelf");
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "shelf" && book && (
          <Shelf
            books={books}
            book={book}
            finished={reads.length}
            onPick={setOpen}
            onOpen={() => go("book")}
            onYear={() => go("year")}
          />
        )}
        {page === "book" && book && (
          <BookPage
            book={book}
            // Only the sample book was already read today.
            from={book.id === OPEN ? TODAY.startPage : book.page}
            minutes={minutes}
            onSave={save}
            onBack={() => go("shelf")}
          />
        )}
        {page === "year" && <YearPage reads={reads} onBack={() => go("shelf")} />}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.night },
});
