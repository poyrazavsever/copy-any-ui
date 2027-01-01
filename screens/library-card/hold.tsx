import { ArrowLeft } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Choose } from "./choose";
import { Cover } from "./cover";
import { type Book, BRANCHES, dayAt, type Hold, KEPT, openDays, place } from "./data";
import { Foot } from "./parts";
import { Slip } from "./slip";
import { colors, fonts, tight } from "./theme";

type Props = {
  book: Book;
  /** Set once it has been asked for. */
  hold?: Hold;
  onHold: (hold: Hold) => void;
  onCancel: () => void;
  onCard: () => void;
  onBack: () => void;
};

/** Pick where and when. The page says your place in line and how long the book waits for you. */
export function HoldPage({ book, hold, onHold, onCancel, onCard, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [branchId, setBranchId] = useState("market");
  const [picked, setPicked] = useState<number | null>(null);
  const branch = BRANCHES.find((one) => one.id === branchId) ?? BRANCHES[0];
  if (!branch) return null;
  const days = openDays(branch, book.days);
  // A day on which the new branch is closed moves to its first open one.
  const day = picked !== null && days.includes(picked) ? picked : (days[0] ?? book.days);

  return (
    <View style={[styles.page, { paddingTop: insets.top + 8 }]}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Pressable role="button" aria-label="Back" onPress={onBack} style={styles.back}>
          <ArrowLeft size={26} strokeWidth={2.2} color={colors.ink} />
        </Pressable>
        <View style={styles.top}>
          <Cover book={book} width={Math.min(width * 0.36, 150)} />
          <View style={styles.words}>
            <Text
              maxFontSizeMultiplier={1.1}
              style={[styles.place, { fontSize: Math.min(width * 0.098, 38) }]}
            >
              {place(book.ahead)} in line
            </Text>
            <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
              {book.title}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.note}>
              {book.shelf
                ? `${book.shelf}. We take it down for you.`
                : `It is out. We expect it for you on ${dayAt(book.days).text}.`}
            </Text>
          </View>
        </View>
        {hold ? (
          <Slip hold={hold} onCancel={onCancel} />
        ) : (
          <Choose branch={branch} days={days} day={day} onBranch={setBranchId} onDay={setPicked} />
        )}
      </ScrollView>
      {!hold && (
        <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.until}>
          Ready until {dayAt(day + KEPT).text}
        </Text>
      )}
      {hold ? (
        <Foot word="Back to my card" light onPress={onCard} />
      ) : (
        <Foot word="Hold it for me" onPress={() => onHold({ book, branch: branch.name, day })} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  body: { paddingBottom: 12 },
  back: { width: 48, height: 48, marginLeft: 8, alignItems: "center", justifyContent: "center" },
  top: { flexDirection: "row", gap: 18, paddingHorizontal: 20, paddingTop: 2 },
  words: { flex: 1 },
  place: {
    ...tight,
    fontFamily: fonts.narrow,
    lineHeight: 42,
    color: colors.oxblood,
  },
  title: {
    ...tight,
    paddingTop: 8,
    fontFamily: fonts.strong,
    fontSize: 19,
    lineHeight: 25,
    color: colors.ink,
  },
  note: {
    ...tight,
    paddingTop: 4,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
  until: {
    ...tight,
    paddingTop: 10,
    textAlign: "center",
    fontFamily: fonts.strong,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
  },
});
