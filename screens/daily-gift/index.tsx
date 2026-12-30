import { BricolageGrotesque_400Regular } from "@expo-google-fonts/bricolage-grotesque/400Regular";
import { BricolageGrotesque_600SemiBold } from "@expo-google-fonts/bricolage-grotesque/600SemiBold";
import { BricolageGrotesque_800ExtraBold } from "@expo-google-fonts/bricolage-grotesque/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { COINS, type Good, TODAY, WEEK } from "./data";
import { Gift } from "./gift";
import { PageTurn, usePages } from "./pages";
import { Shop } from "./shop";
import { colors } from "./theme";

export type Page = "gift" | "shop";

/** A box to open every day, and a small shop for the coins inside. */
export default function DailyGift({ start = "gift" }: { start?: Page }) {
  const [ready] = useFonts({
    BricolageGrotesque_400Regular,
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_800ExtraBold,
  });
  const { page, way, go } = usePages<Page>("gift", start);
  const [coins, setCoins] = useState(COINS);
  const [opened, setOpened] = useState(false);
  const [bought, setBought] = useState<string[]>([]);

  if (!ready) return <View style={styles.screen} />;

  const open = () => {
    if (opened) return;
    setOpened(true);
    setCoins(coins + (WEEK[TODAY]?.coins ?? 0));
  };
  const buy = (good: Good) => {
    if (bought.includes(good.id) || coins < good.price) return;
    setBought([...bought, good.id]);
    setCoins(coins - good.price);
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "gift" ? (
          <Gift coins={coins} opened={opened} onOpen={open} onShop={() => go("shop")} />
        ) : (
          <Shop coins={coins} bought={bought} onBuy={buy} onBack={() => go("gift")} />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.cherry },
});
