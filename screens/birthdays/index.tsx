import { Fredoka_400Regular } from "@expo-google-fonts/fredoka/400Regular";
import { Fredoka_500Medium } from "@expo-google-fonts/fredoka/500Medium";
import { Fredoka_600SemiBold } from "@expo-google-fonts/fredoka/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { type Card, CardPage } from "./card";
import { lineUp, type Rules } from "./data";
import { DRAWINGS } from "./drawings";
import { PageTurn, usePages } from "./pages";
import { PersonPage } from "./person";
import { colors } from "./theme";
import { Year } from "./year";

export type Page = "year" | "person" | "card";

/** The year as a round table: turn it to the next birthday, find the idea, write the card. */
export default function BirthdayList({ start = "year" }: { start?: Page }) {
  const [ready] = useFonts({ Fredoka_400Regular, Fredoka_500Medium, Fredoka_600SemiBold });
  const { page, way, go, back } = usePages<Page>("year", start);
  const [rules, setRules] = useState<Rules>({});
  const [front, setFront] = useState(0);
  const [bought, setBought] = useState<string[]>([]);
  const [cards, setCards] = useState<Record<string, Card>>({});

  const guests = lineUp(rules);
  const guest = guests[front];
  if (!ready || !guest) return <View style={styles.screen} />;

  const { id } = guest;
  const card = cards[id] ?? {
    drawing: DRAWINGS[front % DRAWINGS.length]?.id ?? "candles",
    words: guest.words,
    ready: false,
  };
  const has = bought.includes(id);

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "year" && (
          <Year
            guests={guests}
            front={front}
            ready={card.ready}
            onFront={setFront}
            onOpen={() => go("person")}
          />
        )}
        {page === "person" && (
          <PersonPage
            guest={guest}
            rule={rules[id] ?? "before"}
            bought={has}
            ready={card.ready}
            onRule={(rule) => setRules({ ...rules, [id]: rule })}
            onBought={() => setBought(has ? bought.filter((one) => one !== id) : [...bought, id])}
            onCard={() => go("card")}
            onBack={back}
          />
        )}
        {page === "card" && (
          <CardPage
            guest={guest}
            card={card}
            onChange={(next) => setCards({ ...cards, [id]: next })}
            onBack={() => go("person")}
            onDone={() => go("year")}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.milk },
});
