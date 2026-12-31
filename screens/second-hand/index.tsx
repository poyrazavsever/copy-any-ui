import { HankenGrotesk_500Medium } from "@expo-google-fonts/hanken-grotesk/500Medium";
import { HankenGrotesk_700Bold } from "@expo-google-fonts/hanken-grotesk/700Bold";
import { HankenGrotesk_800ExtraBold } from "@expo-google-fonts/hanken-grotesk/800ExtraBold";
import { useFonts } from "expo-font";
import { useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { type Draft, EMPTY, PHOTO, SAMPLE, THINGS } from "./data";
import { Near } from "./near";
import { PageTurn, usePages } from "./pages";
import { Sell } from "./sell";
import { colors } from "./theme";
import { ThingPage } from "./thing";

export type Page = "near" | "thing" | "sell";

/** Second-hand market: things near you, one thing with an offer, and selling your own. */
export default function SecondHand({ start = "near" }: { start?: Page }) {
  const [ready] = useFonts({
    HankenGrotesk_500Medium,
    HankenGrotesk_700Bold,
    HankenGrotesk_800ExtraBold,
  });
  const { page, way, go, back } = usePages<Page>("near", start);
  const [things, setThings] = useState(THINGS);
  const [offers, setOffers] = useState<Record<string, number>>({});
  const [open, setOpen] = useState("tub");
  const made = useRef(0);

  if (!ready) return <View style={styles.screen} />;

  const thing = things.find((one) => one.id === open);

  const post = (draft: Draft) => {
    made.current += 1;
    const price = Number(draft.price);
    setThings([
      {
        id: `mine${made.current}`,
        title: draft.title.trim(),
        kind: "Other",
        price,
        lowest: draft.lowest ? Number(draft.lowest) : price,
        picture: PHOTO,
        ratio: 1.1,
        state: `Where to meet: ${draft.place.toLowerCase()}.`,
        seller: { name: "You" },
        metres: 0,
        mine: true,
      },
      ...things,
    ]);
    go("near");
  };

  const offer = (id: string, amount: number | null) => {
    const { [id]: _, ...rest } = offers;
    setOffers(amount === null ? rest : { ...rest, [id]: amount });
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "near" && (
          <Near
            things={things}
            offers={offers}
            onOpen={(id) => {
              setOpen(id);
              go("thing");
            }}
            onSell={() => go("sell")}
          />
        )}
        {page === "thing" && thing && (
          <ThingPage
            thing={thing}
            offered={offers[thing.id]}
            onOffer={(amount) => offer(thing.id, amount)}
            onRemove={() => {
              setThings(things.filter((one) => one.id !== thing.id));
              back();
            }}
            onBack={back}
          />
        )}
        {page === "sell" && (
          <Sell first={start === "sell" ? SAMPLE : EMPTY} onPost={post} onBack={back} />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.paper },
});
