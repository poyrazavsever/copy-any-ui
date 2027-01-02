import { Outfit_300Light } from "@expo-google-fonts/outfit/300Light";
import { Outfit_400Regular } from "@expo-google-fonts/outfit/400Regular";
import { Outfit_500Medium } from "@expo-google-fonts/outfit/500Medium";
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Book } from "./book";
import { BOOK, TRIES } from "./data";
import { Lesson } from "./lesson";
import type { Point } from "./line";
import type { Shape } from "./measure";
import { PageTurn, usePages } from "./pages";
import { Tabs } from "./parts";
import { Shapes } from "./shapes";
import { addLine, newPage, type SketchPage, undo } from "./sketchbook";
import { SUBJECTS, type SubjectId } from "./subjects";
import { colors } from "./theme";

export type Page = "lesson" | "shapes" | "book";

/** Learn to draw with a finger: guided lessons, plain shapes, and a book that keeps every page. */
export default function DrawAlong({ start = "lesson" }: { start?: Page }) {
  const [ready] = useFonts({ Outfit_300Light, Outfit_400Regular, Outfit_500Medium });
  const { page, way, go } = usePages<Page>("lesson", start);
  const [book, setBook] = useState<SketchPage[]>(BOOK);
  /** The page on the table, and the one the book is open at. */
  const [openId, setOpenId] = useState(BOOK[BOOK.length - 1].id);
  const [leaf, setLeaf] = useState(3);
  const [shape, setShape] = useState<Shape>("circle");
  const [tries, setTries] = useState(TRIES);
  const [blank, setBlank] = useState(false);

  if (!ready) return <View style={styles.screen} />;

  const open = book.find((one) => one.id === openId) ?? book[book.length - 1];

  const change = (next: SketchPage) => {
    setBook(book.map((one) => (one.id === next.id ? next : one)));
    setLeaf(book.indexOf(open));
  };
  const show = (pages: SketchPage[], one: SketchPage) => {
    setBook(pages);
    setOpenId(one.id);
    setLeaf(pages.indexOf(one));
  };
  const begin = (subject: SubjectId) => {
    const pages = newPage(book, subject);
    show(pages, pages[pages.length - 1]);
  };
  /** Goes on with a page of this subject that isn't finished, or takes a new one. */
  const choose = (subject: SubjectId) => {
    if (subject === open.subject && open.step < SUBJECTS[subject].steps.length) return;
    const waiting = book.findLast(
      (one) =>
        one.subject === subject &&
        one.lines.length > 0 &&
        one.step < SUBJECTS[subject].steps.length,
    );
    if (waiting) show(book, waiting);
    else begin(subject);
  };
  const draw = (points: Point[]) => {
    const next = addLine(open, points);
    if (next.step !== open.step) Haptics.selectionAsync();
    change(next);
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "lesson" && (
          <Lesson
            page={open}
            onLine={draw}
            onUndo={() => change(undo(open))}
            onStep={() => change({ ...open, step: open.step + 1 })}
            onSubject={choose}
          />
        )}
        {page === "shapes" && (
          <Shapes
            shape={shape}
            tries={tries[shape]}
            blank={blank}
            onShape={(next) => {
              setShape(next);
              setBlank(false);
            }}
            onStart={() => setBlank(true)}
            onLine={(points) => {
              setTries({ ...tries, [shape]: [...tries[shape], points] });
              setBlank(false);
            }}
          />
        )}
        {page === "book" && (
          <Book
            book={book}
            at={Math.min(leaf, book.length - 1)}
            onTurn={setLeaf}
            onOpen={(one) => {
              show(book, one);
              go("lesson");
            }}
            onAgain={(one) => {
              begin(one.subject);
              go("lesson");
            }}
          />
        )}
      </PageTurn>
      <Tabs page={page} onOpen={go} />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.ground },
});
