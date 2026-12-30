import { InstrumentSans_400Regular } from "@expo-google-fonts/instrument-sans/400Regular";
import { InstrumentSans_500Medium } from "@expo-google-fonts/instrument-sans/500Medium";
import { InstrumentSans_600SemiBold } from "@expo-google-fonts/instrument-sans/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { CardPage } from "./card";
import { ACCOUNT, ENTRIES, PEOPLE } from "./data";
import { Home } from "./home";
import { PageTurn, usePages } from "./pages";
import { Send } from "./send";
import { colors } from "./theme";

export type Page = "home" | "card" | "send";

/** An everyday bank: what you have, your card, and sending money to people you know. */
export default function CardAndCash({ start = "home" }: { start?: Page }) {
  const [ready] = useFonts({
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
  });
  const { page, way, go } = usePages<Page>("home", start);
  const [entries, setEntries] = useState(ENTRIES);
  const [balance, setBalance] = useState(ACCOUNT.balance);
  const [frozen, setFrozen] = useState(false);
  const [limit, setLimit] = useState(ACCOUNT.limit);

  if (!ready) return <View style={styles.screen} />;

  const spent = entries.reduce((sum, entry) => (entry.card ? sum - entry.cents : sum), 0);
  const send = (to: string, cents: number) => {
    const name = PEOPLE.find((person) => person.id === to)?.name ?? "";
    setBalance(balance - cents);
    setEntries([
      { id: `s${entries.length}`, name, when: "Sent just now", cents: -cents, kind: "sent" },
      ...entries,
    ]);
    go("home");
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "home" && (
          <Home balance={balance} entries={entries} frozen={frozen} onOpen={go} />
        )}
        {page === "card" && (
          <CardPage
            frozen={frozen}
            spent={spent}
            limit={limit}
            onFreeze={() => setFrozen(!frozen)}
            onLimit={setLimit}
            onBack={() => go("home")}
          />
        )}
        {page === "send" && <Send balance={balance} onSend={send} onBack={() => go("home")} />}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.paper },
});
