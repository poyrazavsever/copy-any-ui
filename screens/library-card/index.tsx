import { BigShoulders_800ExtraBold } from "@expo-google-fonts/big-shoulders/800ExtraBold";
import { NunitoSans_500Medium } from "@expo-google-fonts/nunito-sans/500Medium";
import { NunitoSans_700Bold } from "@expo-google-fonts/nunito-sans/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Card } from "./card";
import { BOOKS, type Hold, LOAN, LOANS } from "./data";
import { Find } from "./find";
import { HoldPage } from "./hold";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";

export type Page = "card" | "find" | "hold";

/** A library card with what is at home, ten books to look through, and a hold at your branch. */
export default function LibraryCard({ start = "card" }: { start?: Page }) {
  const [ready] = useFonts({
    BigShoulders_800ExtraBold,
    NunitoSans_500Medium,
    NunitoSans_700Bold,
  });
  const { page, way, go, back } = usePages<Page>("card", start);
  const [loans, setLoans] = useState(LOANS);
  const [holds, setHolds] = useState<Hold[]>([]);
  const [words, setWords] = useState("");
  const [inOnly, setInOnly] = useState(false);
  const [bookId, setBookId] = useState(1);
  const book = BOOKS.find((one) => one.id === bookId);
  if (!ready) return <View style={styles.screen} />;

  const open = (id: number) => {
    setBookId(id);
    go("hold");
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "card" && (
          <Card
            loans={loans}
            holds={holds}
            onRenew={(id) =>
              setLoans(
                loans.map((one) => (one.id === id ? { ...one, left: LOAN, renewed: true } : one)),
              )
            }
            onFind={() => go("find")}
            onHold={open}
          />
        )}
        {page === "find" && (
          <Find
            words={words}
            inOnly={inOnly}
            held={holds.map((one) => one.book.id)}
            onWords={setWords}
            onInOnly={setInOnly}
            onOpen={open}
            onBack={back}
          />
        )}
        {page === "hold" && book && (
          <HoldPage
            book={book}
            hold={holds.find((one) => one.book.id === book.id)}
            onHold={(hold) => setHolds([...holds, hold])}
            onCancel={() => setHolds(holds.filter((one) => one.book.id !== book.id))}
            onCard={() => go("card")}
            onBack={back}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.page },
});
