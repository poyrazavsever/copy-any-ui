import { useEffect, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Pager } from "./pager";
import { Button } from "./parts";
import { Sheet, TALL } from "./sheet";
import type { SketchPage } from "./sketchbook";
import { SUBJECTS } from "./subjects";
import { colors, fonts, tight } from "./theme";

const SMALL = 44;
const STEP = SMALL + 12;

type Props = {
  book: SketchPage[];
  at: number;
  onTurn: (at: number) => void;
  /** Goes on with this page. */
  onOpen: (page: SketchPage) => void;
  /** The same subject on a new page. */
  onAgain: (page: SketchPage) => void;
};

/** Every page you drew on, in order. */
export function Book({ book, at, onTurn, onOpen, onAgain }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [room, setRoom] = useState(0);
  const strip = useRef<ScrollViewInstance>(null);
  const page = book[at];
  const { name, steps } = SUBJECTS[page.subject];
  const done = page.step >= steps.length;
  // As wide as the phone allows with the neighbours in sight, and as high as there is room.
  const wide = Math.min(width * 0.76, (room - 8) / TALL);

  useEffect(() => {
    strip.current?.scrollTo({ x: at * STEP - width / 2 + STEP, animated: true });
  }, [at, width]);

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.page, { paddingTop: insets.top + 12 }]}
    >
      <View style={styles.head}>
        <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
          Book
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.total}>
          {book.length === 1 ? "1 page" : `${book.length} pages`}
        </Text>
      </View>

      <View style={styles.room} onLayout={(event) => setRoom(event.nativeEvent.layout.height)}>
        {room > 0 && <Pager book={book} at={at} wide={wide} onTurn={onTurn} />}
      </View>

      <ScrollView
        ref={strip}
        horizontal
        role="tablist"
        aria-label="Pages"
        showsHorizontalScrollIndicator={false}
        style={styles.strip}
        contentContainerStyle={styles.stripRow}
      >
        {book.map((one, i) => (
          <Pressable
            key={one.id}
            role="tab"
            aria-selected={i === at}
            aria-label={`Page ${i + 1}, ${SUBJECTS[one.subject].name}`}
            onPress={() => onTurn(i)}
            style={[styles.small, i === at && { borderColor: colors.ink }]}
          >
            <Sheet page={one} number={i + 1} wide={SMALL} />
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.foot}>
        <View aria-live="polite" style={styles.words}>
          <Text maxFontSizeMultiplier={1.2} style={styles.name}>
            {name}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.note}>
            {done ? `All ${steps.length} steps` : `${page.step} of ${steps.length} steps`}
          </Text>
        </View>
        <View style={styles.actions}>
          {!done && <Button word="Go on" onPress={() => onOpen(page)} />}
          <Button
            word={done ? "Start again on a new page" : "Start again"}
            quiet={!done}
            onPress={() => onAgain(page)}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1 },
  head: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    paddingHorizontal: 24,
  },
  title: {
    ...tight,
    fontFamily: fonts.light,
    fontSize: 42,
    lineHeight: 50,
    letterSpacing: -1,
    color: colors.ink,
  },
  total: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 22, color: colors.soft },
  room: { flex: 1, minHeight: 210, justifyContent: "center", marginTop: 12 },
  strip: { flexGrow: 0, marginTop: 14 },
  stripRow: { flexGrow: 1, justifyContent: "center", gap: 4, paddingHorizontal: 20 },
  small: { padding: 2, borderWidth: 2, borderColor: "transparent", borderRadius: 6 },
  foot: { gap: 14, paddingHorizontal: 24, paddingTop: 14, paddingBottom: 6 },
  words: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
  name: { ...tight, fontFamily: fonts.body, fontSize: 21, lineHeight: 27, color: colors.ink },
  note: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.soft },
  actions: { flexDirection: "row", gap: 10 },
});
