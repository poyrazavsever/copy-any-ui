import { BigShoulders_800ExtraBold } from "@expo-google-fonts/big-shoulders/800ExtraBold";
import { HankenGrotesk_500Medium } from "@expo-google-fonts/hanken-grotesk/500Medium";
import { HankenGrotesk_700Bold } from "@expo-google-fonts/hanken-grotesk/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { BasketPage } from "./basket";
import { BurgerPage } from "./burger";
import { BASKET, BUILD, type Line, sameLine } from "./data";
import { Menu } from "./menu";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";

export type Page = "menu" | "burger" | "basket";

/** Burgers late at night: a menu of photos, a burger you stack yourself, and the basket. */
export default function BurgerNight({ start = "menu" }: { start?: Page }) {
  const [ready] = useFonts({
    BigShoulders_800ExtraBold,
    HankenGrotesk_500Medium,
    HankenGrotesk_700Bold,
  });
  const { page, way, go } = usePages<Page>("menu", start);
  const [basket, setBasket] = useState(BASKET);
  const [build, setBuild] = useState(BUILD);
  const [sent, setSent] = useState(false);

  if (!ready) return <View style={styles.screen} />;

  const change = (line: Line, by: number) => {
    // A sent order is closed: the next thing starts a new basket.
    const now = sent ? [] : basket;
    setSent(false);
    const there = now.some((one) => sameLine(one, line));
    setBasket(
      there
        ? now
            .map((one) => (sameLine(one, line) ? { ...one, count: one.count + by } : one))
            .filter((one) => one.count > 0)
        : [...now, { ...line, count: by }],
    );
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "menu" && (
          <Menu
            basket={sent ? [] : basket}
            onBuild={() => go("burger")}
            onAdd={(id) => change({ id, count: 1 }, 1)}
            onBasket={() => go("basket")}
          />
        )}
        {page === "burger" && (
          <BurgerPage
            build={build}
            onBuild={setBuild}
            onAdd={() => {
              change({ id: "own", count: 1, build }, 1);
              go("basket");
            }}
            onBack={() => go("menu")}
          />
        )}
        {page === "basket" && (
          <BasketPage
            basket={basket}
            sent={sent}
            onChange={change}
            onSend={() => setSent(true)}
            onBack={() => {
              // A sent order leaves an empty basket behind.
              if (sent) setBasket([]);
              setSent(false);
              go("menu");
            }}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.night },
});
