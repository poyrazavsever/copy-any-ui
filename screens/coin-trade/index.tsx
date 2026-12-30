import { HankenGrotesk_500Medium } from "@expo-google-fonts/hanken-grotesk/500Medium";
import { HankenGrotesk_700Bold } from "@expo-google-fonts/hanken-grotesk/700Bold";
import { HankenGrotesk_800ExtraBold } from "@expo-google-fonts/hanken-grotesk/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { CASH, type CoinId, HELD, type Order, orderFor, SAMPLE } from "./data";
import { Done } from "./done";
import { PageTurn, usePages } from "./pages";
import { Portfolio } from "./portfolio";
import { colors } from "./theme";
import { Trade } from "./trade";

export type Page = "portfolio" | "trade" | "done";

/** What is owned after an order. */
function settle(order: Order, held = HELD, cash = CASH) {
  const way = order.side === "buy" ? 1 : -1;
  return {
    held: { ...held, [order.coin]: held[order.coin] + way * order.units },
    cash: cash - way * order.cents,
  };
}

const FIRST = orderFor(SAMPLE.coin, SAMPLE.side, SAMPLE.share, HELD, CASH);

/** A coin app in three pages: what you own, a trade, and the receipt. */
export default function CoinTrade({ start = "portfolio" }: { start?: Page }) {
  const [ready] = useFonts({
    HankenGrotesk_500Medium,
    HankenGrotesk_700Bold,
    HankenGrotesk_800ExtraBold,
  });
  const { page, way, go } = usePages<Page>("portfolio", start);
  const [coin, setCoin] = useState<CoinId>(SAMPLE.coin);
  const [order, setOrder] = useState(FIRST);
  const [own, setOwn] = useState(() =>
    start === "done" ? settle(FIRST) : { held: HELD, cash: CASH },
  );

  if (!ready) return <View style={styles.screen} />;

  const trade = (next: Order) => {
    setOrder(next);
    setOwn(settle(next, own.held, own.cash));
    go("done");
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "portfolio" && (
          <Portfolio
            {...own}
            coin={coin}
            onTrade={(id) => {
              setCoin(id);
              go("trade");
            }}
          />
        )}
        {page === "trade" && (
          <Trade {...own} coin={coin} onTrade={trade} onBack={() => go("portfolio")} />
        )}
        {page === "done" && <Done order={order} cash={own.cash} onClose={() => go("portfolio")} />}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.plum },
});
