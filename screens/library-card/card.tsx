import { ChevronRight, Search } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Code } from "./code";
import { CARD, dayAt, type Hold, type Loan, place, READER, TOWN } from "./data";
import { LoanRow } from "./loan";
import { Foot } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  loans: Loan[];
  holds: Hold[];
  onRenew: (id: number) => void;
  onFind: () => void;
  onHold: (bookId: number) => void;
};

/** The card to show at the desk, and under it what is still at home. */
export function Card({ loans, holds, onRenew, onFind, onHold }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 12 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.town, { fontSize: Math.min(width * 0.1, 40) }]}
          >
            {TOWN} Library
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.reader}>
            {READER}
          </Text>
          <View style={styles.code}>
            <Code digits={CARD} height={64} />
            <Text maxFontSizeMultiplier={1.1} style={styles.number}>
              {CARD.replace(/(.{4})(?=.)/g, "$1 ")}
            </Text>
          </View>
        </View>

        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          At home
        </Text>
        <View style={styles.list}>
          {loans.map((loan) => (
            <LoanRow key={loan.id} loan={loan} onRenew={() => onRenew(loan.id)} />
          ))}
        </View>

        {holds.length > 0 && (
          <>
            <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
              On hold
            </Text>
            {holds.map(({ book, day, branch }) => (
              <Pressable
                key={book.id}
                role="button"
                onPress={() => onHold(book.id)}
                style={({ pressed }) => [styles.hold, pressed && { opacity: 0.6 }]}
              >
                <View style={styles.words}>
                  <Text maxFontSizeMultiplier={1.3} style={styles.book}>
                    {book.title}
                  </Text>
                  <Text maxFontSizeMultiplier={1.3} style={styles.when}>
                    {place(book.ahead)} in line, {branch}, {dayAt(day).text}
                  </Text>
                </View>
                <ChevronRight size={24} strokeWidth={2.2} color={colors.oxblood} />
              </Pressable>
            ))}
          </>
        )}
      </ScrollView>
      <Foot
        word="Find a book"
        icon={<Search size={22} strokeWidth={2.6} color={colors.white} />}
        onPress={onFind}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  card: {
    marginHorizontal: 20,
    padding: 18,
    borderRadius: 12,
    backgroundColor: colors.oxblood,
  },
  town: {
    ...tight,
    fontFamily: fonts.narrow,
    lineHeight: 44,
    color: colors.white,
  },
  reader: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.white },
  code: {
    marginTop: 26,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 10,
    borderRadius: 4,
    backgroundColor: colors.white,
  },
  number: {
    ...tight,
    paddingTop: 8,
    textAlign: "center",
    fontFamily: fonts.strong,
    fontSize: 15,
    letterSpacing: 1.5,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  title: {
    ...tight,
    paddingHorizontal: 20,
    paddingTop: 26,
    paddingBottom: 10,
    fontFamily: fonts.narrow,
    fontSize: 30,
    lineHeight: 34,
    color: colors.ink,
  },
  list: { gap: 6, paddingHorizontal: 20 },
  hold: { minHeight: 60, flexDirection: "row", alignItems: "center", paddingHorizontal: 20 },
  words: { flex: 1 },
  book: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 24, color: colors.ink },
  when: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
});
