import { CalendarDays } from "lucide-react-native";
import { useRef, useState } from "react";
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
import { Bed } from "./bed";
import { doubt, freeIn, type Row, type Word, wordsFor } from "./data";
import { Round } from "./parts";
import { Plant } from "./plant";
import { colors, fonts, tight } from "./theme";
import { VEGETABLES, type VegId, veg } from "./vegetables";

const GAP = 12;

type Props = {
  beds: Row[][];
  bed: number;
  onBed: (bed: number) => void;
  /** Puts a row at the end of the bed and returns its number. */
  onAdd: (id: VegId) => number;
  onRow: (id: number) => void;
  onMonth: () => void;
};

export function BedsPage({ beds, bed, onBed, onAdd, onRow, onMonth }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [fresh, setFresh] = useState<number>();
  const [said, setSaid] = useState<Word>();
  const scroller = useRef<ScrollViewInstance>(null);
  const rows = beds[bed] ?? [];
  // Wide enough to tap a row, low enough to keep the vegetables on screen; the next bed looks in.
  const wide = Math.min(
    width - 48,
    Math.max(264, (height - insets.top - insets.bottom - 290) * 0.8),
  );
  const side = (width - wide) / 2;
  const narrow = width < 360;
  const word = said ?? wordsFor(rows);

  const turnTo = (next: number) => {
    setSaid(undefined);
    onBed(next);
  };
  const add = (id: VegId) => {
    const wrong = doubt(rows, id);
    const fits = veg(id).row <= freeIn(rows);
    if (fits) setFresh(onAdd(id));
    // A bad neighbour matters more than a late month.
    const then = wordsFor([...rows, { id: 0, veg: id, age: 0, dry: 0, grams: 0, note: "" }]);
    setSaid(fits && then.bad ? then : (wrong ?? then));
  };

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "space-between",
        paddingTop: insets.top + 10,
        paddingBottom: Math.max(insets.bottom - 8, 10),
      }}
      bounces={false}
    >
      <View style={[styles.top, narrow && { paddingHorizontal: 16 }]}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.05}
          style={[styles.title, narrow && { fontSize: 32 }]}
        >
          Bed {bed + 1}
        </Text>
        <View role="tablist" style={[styles.tabs, narrow && { paddingLeft: 2 }]}>
          {beds.map((_, index) => (
            <Pressable
              // biome-ignore lint/suspicious/noArrayIndexKey: beds keep their place
              key={index}
              role="tab"
              aria-label={`Bed ${index + 1}`}
              aria-selected={index === bed}
              onPress={() => {
                turnTo(index);
                scroller.current?.scrollTo({ x: index * (wide + GAP), animated: true });
              }}
              style={styles.tab}
            >
              <View style={[styles.mark, index === bed && styles.markOn]} />
            </Pressable>
          ))}
        </View>
        <Round label="What to do this month" icon={CalendarDays} onPress={onMonth} />
      </View>
      <ScrollView
        ref={scroller}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={wide + GAP}
        decelerationRate="fast"
        // Back from another page: the bed you were at, without a ride past the others.
        onLayout={() => scroller.current?.scrollTo({ x: bed * (wide + GAP), animated: false })}
        scrollEventThrottle={32}
        onScroll={(event) => {
          const at = event.nativeEvent.contentOffset.x / (wide + GAP);
          const next = Math.round(at);
          // Only once it lies still, so a tap on a far tab does not stop on the way.
          if (Math.abs(at - next) < 0.02 && next !== bed) turnTo(next);
        }}
        style={styles.beds}
        contentContainerStyle={{ gap: GAP, paddingHorizontal: side }}
      >
        {beds.map((one, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: beds keep their place
          <Bed key={index} rows={one} width={wide} fresh={fresh} onRow={onRow} />
        ))}
      </ScrollView>
      <Text
        aria-live="polite"
        maxFontSizeMultiplier={1.15}
        style={[styles.word, { color: word.bad ? colors.beet : colors.green }]}
      >
        {word.text}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.shelf}
        contentContainerStyle={styles.choices}
      >
        {VEGETABLES.map((one) => (
          <Pressable
            key={one.id}
            role="button"
            aria-label={`Add a row of ${one.many.toLowerCase()}`}
            onPress={() => add(one.id)}
            style={({ pressed }) => [styles.choice, pressed && { transform: [{ scale: 0.94 }] }]}
          >
            <View style={styles.dish}>
              <Plant id={one.id} size={54} />
            </View>
            <Text maxFontSizeMultiplier={1.1} style={styles.choiceWord}>
              {one.name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  top: { flexDirection: "row", alignItems: "center", paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.heavy, fontSize: 38, letterSpacing: -1, color: colors.ink },
  tabs: { flex: 1, flexDirection: "row", paddingLeft: 10 },
  tab: { width: 44, height: 48, alignItems: "center", justifyContent: "center" },
  // A small bed for each bed.
  mark: { width: 20, height: 25, borderRadius: 6, backgroundColor: colors.coolDeep },
  markOn: { backgroundColor: colors.earth },
  beds: { flexGrow: 0, marginTop: 10 },
  word: {
    ...tight,
    minHeight: 48,
    fontFamily: fonts.strong,
    fontSize: 18,
    lineHeight: 24,
    textAlignVertical: "center",
    paddingTop: 12,
    paddingHorizontal: 24,
  },
  shelf: { flexGrow: 0 },
  choices: { gap: 2, paddingHorizontal: 16 },
  choice: { width: 84, alignItems: "center", paddingVertical: 4 },
  dish: {
    width: 68,
    height: 68,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cool,
    borderRadius: 24,
  },
  choiceWord: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
    color: colors.ink,
  },
});
