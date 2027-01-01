import { HankenGrotesk_500Medium } from "@expo-google-fonts/hanken-grotesk/500Medium";
import { HankenGrotesk_700Bold } from "@expo-google-fonts/hanken-grotesk/700Bold";
import { HankenGrotesk_900Black } from "@expo-google-fonts/hanken-grotesk/900Black";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { BASKET, type Basket, SALES, SHOP, total } from "./data";
import { Evening } from "./evening";
import { Pay } from "./pay";
import { Sell } from "./sell";
import { colors } from "./theme";
import { PageTurn, usePages } from "./trail";

export type Page = "sell" | "pay" | "evening";

/** A till for one thumb: tap flowers onto the sum, hand out the right change, count the drawer. */
export default function ShopTill({ start = "sell" }: { start?: Page }) {
  const [ready] = useFonts({
    HankenGrotesk_500Medium,
    HankenGrotesk_700Bold,
    HankenGrotesk_900Black,
  });
  const { page, way, go, back } = usePages<Page>("sell", start);
  const [basket, setBasket] = useState<Basket>(BASKET);
  const [sales, setSales] = useState(SALES);
  const [closed, setClosed] = useState(false);
  if (!ready) return <View style={styles.screen} />;

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "sell" && (
          <Sell
            basket={basket}
            // From the last one, so quick taps do not swallow each other.
            onMany={(id, many) => setBasket((now) => ({ ...now, [id]: many }))}
            onClear={() => setBasket({})}
            onPay={() => go("pay")}
            onEvening={() => go("evening")}
          />
        )}
        {page === "pay" && (
          <Pay
            cents={total(basket)}
            put={start === "pay" ? [5000] : []}
            onPaid={(cash) => {
              setSales([...sales, { hour: SHOP.hour, cash, basket }]);
              setBasket({});
              setClosed(false);
              back();
            }}
            onBack={back}
          />
        )}
        {page === "evening" && (
          <Evening sales={sales} closed={closed} onClose={() => setClosed(true)} onBack={back} />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
