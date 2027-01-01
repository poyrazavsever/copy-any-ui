import { BricolageGrotesque_500Medium } from "@expo-google-fonts/bricolage-grotesque/500Medium";
import { BricolageGrotesque_700Bold } from "@expo-google-fonts/bricolage-grotesque/700Bold";
import { BricolageGrotesque_800ExtraBold } from "@expo-google-fonts/bricolage-grotesque/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { BasketPage } from "./basket";
import { BASKET, PICKED, STALLS, TIME } from "./data";
import { PageTurn, usePages } from "./pages";
import { Square } from "./square";
import { StallPage } from "./stall";
import { colors } from "./theme";

export type Page = "square" | "stall" | "basket";

/** One market square from above: pick a stall, take what you need, and walk it once in order. */
export default function FarmMarket({ start = "square" }: { start?: Page }) {
  const [ready] = useFonts({
    BricolageGrotesque_500Medium,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
  });
  const { page, way, go, back } = usePages<Page>("square", start);
  const [picked, setPicked] = useState(PICKED);
  const [basket, setBasket] = useState(BASKET);
  const [time, setTime] = useState(TIME);
  const [held, setHeld] = useState(false);
  const stall = STALLS.find((one) => one.id === picked) ?? STALLS[0];
  if (!ready || !stall) return <View style={styles.screen} />;

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "square" && (
          <Square
            basket={basket}
            picked={stall}
            onPick={setPicked}
            onStall={() => go("stall")}
            onBasket={() => go("basket")}
          />
        )}
        {page === "stall" && (
          <StallPage
            stall={stall}
            basket={basket}
            onTake={(id, amount) => {
              setBasket({ ...basket, [id]: amount });
              // A changed basket has to be put aside again.
              setHeld(false);
            }}
            onBasket={() => go("basket")}
            onBack={back}
          />
        )}
        {page === "basket" && (
          <BasketPage
            basket={basket}
            time={time}
            held={held}
            onTime={setTime}
            onHold={setHeld}
            onStall={(id) => {
              setPicked(id);
              go("stall");
            }}
            onBack={back}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
