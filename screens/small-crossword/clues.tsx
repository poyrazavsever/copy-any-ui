import { ArrowLeft } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Entry, entries, isFilled, type Way } from "./data";
import { IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  letters: string[];
  /** The clue you were on. */
  entry: Entry;
  onPick: (entry: Entry) => void;
  onBack: () => void;
};

const WAYS: { way: Way; name: string }[] = [
  { way: "across", name: "Across" },
  { way: "down", name: "Down" },
];

/** Both lists on one page. A tap takes you to that word in the grid. */
export function CluesPage({ letters, entry, onPick, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const left = entries.filter((one) => !isFilled(one, letters)).length;

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <View style={styles.bar}>
        <IconButton icon={ArrowLeft} label="Back to the puzzle" onPress={onBack} />
        <Text maxFontSizeMultiplier={1.2} style={styles.left}>
          {left > 0 ? `${left} of ${entries.length} to go` : "All filled in"}
        </Text>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        {WAYS.map(({ way, name }) => (
          <View key={way} style={styles.list}>
            <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
              {name}
            </Text>
            {entries
              .filter((one) => one.way === way)
              .map((one) => (
                <Clue
                  key={one.id}
                  entry={one}
                  word={isFilled(one, letters) ? one.cells.map((at) => letters[at]).join("") : ""}
                  on={one.id === entry.id}
                  onPress={() => onPick(one)}
                />
              ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

type ClueProps = { entry: Entry; word: string; on: boolean; onPress: () => void };

function Clue({ entry, word, on, onPress }: ClueProps) {
  const tone = { color: on ? colors.square : word ? colors.faded : colors.ink };
  return (
    <Pressable
      role="button"
      aria-label={`${entry.number} ${entry.way}, ${entry.clue}, ${word ? `you wrote ${word}` : `${entry.cells.length} letters`}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.clue,
        pressed && { backgroundColor: colors.here },
        on && { backgroundColor: colors.ink },
      ]}
    >
      <Text maxFontSizeMultiplier={1.2} style={[styles.number, tone]}>
        {entry.number}
      </Text>
      <Text maxFontSizeMultiplier={1.5} style={[styles.words, tone]}>
        {word ? entry.clue : `${entry.clue}\u00A0(${entry.cells.length})`}
      </Text>
      {word !== "" && (
        <Text maxFontSizeMultiplier={1.2} style={[styles.word, tone]}>
          {word}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.square },
  bar: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 4,
    paddingRight: 16,
  },
  left: { ...tight, fontFamily: fonts.sans, fontSize: 17, color: colors.ink },
  list: { paddingTop: 14, paddingBottom: 12 },
  title: {
    ...tight,
    paddingHorizontal: 16,
    paddingBottom: 8,
    fontFamily: fonts.serif,
    fontSize: 44,
    lineHeight: 50,
    letterSpacing: -1,
    color: colors.ink,
  },
  clue: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "baseline",
    paddingVertical: 11,
    paddingHorizontal: 16,
  },
  number: { ...tight, width: 34, fontFamily: fonts.strong, fontSize: 17, lineHeight: 26 },
  words: { ...tight, flex: 1, fontFamily: fonts.serif, fontSize: 20, lineHeight: 26 },
  word: { ...tight, paddingLeft: 12, fontFamily: fonts.strong, fontSize: 15, lineHeight: 26 },
});
