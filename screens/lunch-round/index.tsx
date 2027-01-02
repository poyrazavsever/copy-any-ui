import { Nunito_600SemiBold } from "@expo-google-fonts/nunito/600SemiBold";
import { Nunito_800ExtraBold } from "@expo-google-fonts/nunito/800ExtraBold";
import { Nunito_900Black } from "@expo-google-fonts/nunito/900Black";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ME, MY_PICK, PICKS, type Picks } from "./data";
import { MenuPage } from "./menu";
import { OrderPage } from "./order";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { WayPage } from "./way";

export type Page = "menu" | "order" | "way";

/** One lunch order for the whole office: pick a plate, send it together, get paid back. */
export default function LunchRound({ start = "menu" }: { start?: Page }) {
  const [ready] = useFonts({ Nunito_600SemiBold, Nunito_800ExtraBold, Nunito_900Black });
  const { page, way, go, back } = usePages<Page>("menu", start);
  const [picks, setPicks] = useState<Picks>(() =>
    start === "order" || start === "way" ? { ...PICKS, [ME]: MY_PICK } : PICKS,
  );
  const [who, setWho] = useState(ME);
  const [sent, setSent] = useState(start === "way");

  const toOrder = () => {
    setWho(ME);
    go("order");
  };
  const toMenu = (person: string) => {
    setWho(person);
    go("menu");
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      {ready && (
        <PageTurn key={page} way={way}>
          {page === "menu" && (
            <MenuPage
              picks={picks}
              who={who}
              sent={sent}
              onPick={(dish) => {
                setPicks((now) => ({ ...now, [who]: dish }));
                toOrder();
              }}
              onOrder={toOrder}
              onWay={() => go("way")}
            />
          )}
          {page === "order" && (
            <OrderPage
              picks={picks}
              sent={sent}
              onPickFor={toMenu}
              onSend={() => {
                setSent(true);
                go("way");
              }}
              onWay={() => go("way")}
              onBack={() => toMenu(ME)}
            />
          )}
          {page === "way" && (
            <WayPage
              picks={picks}
              onBack={back}
              onNew={() => {
                setPicks(PICKS);
                setSent(false);
                toMenu(ME);
              }}
            />
          )}
        </PageTurn>
      )}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
