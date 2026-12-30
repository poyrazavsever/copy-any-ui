import { FamiljenGrotesk_400Regular } from "@expo-google-fonts/familjen-grotesk/400Regular";
import { FamiljenGrotesk_500Medium } from "@expo-google-fonts/familjen-grotesk/500Medium";
import { FamiljenGrotesk_700Bold } from "@expo-google-fonts/familjen-grotesk/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { CompanyPage } from "./company";
import { CASH, COMPANIES, type CompanyId, OWNED, priceOf } from "./data";
import { PageTurn, usePages } from "./pages";
import { Portfolio } from "./portfolio";
import { colors } from "./theme";
import { Welcome } from "./welcome";

export type Page = "welcome" | "portfolio" | "company";

/** A small investing app: a welcome, what you own, and one company to look at and buy. */
export default function GrowInvest({ start = "welcome" }: { start?: Page }) {
  const [ready] = useFonts({
    FamiljenGrotesk_400Regular,
    FamiljenGrotesk_500Medium,
    FamiljenGrotesk_700Bold,
  });
  const { page, way, go } = usePages<Page>("welcome", start);
  const [open, setOpen] = useState<CompanyId>("fernway");
  const [owned, setOwned] = useState(OWNED);
  const [cash, setCash] = useState(CASH);
  const company = COMPANIES.find((one) => one.id === open);

  if (!ready) return <View style={styles.screen} />;

  const buy = (cents: number) => {
    if (!company) return;
    setOwned({ ...owned, [open]: owned[open] + cents / 100 / priceOf(company) });
    setCash(cash - cents);
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "welcome" && <Welcome onStart={() => go("portfolio")} />}
        {page === "portfolio" && (
          <Portfolio
            owned={owned}
            cash={cash}
            onOpen={(id) => {
              setOpen(id);
              go("company");
            }}
          />
        )}
        {page === "company" && company && (
          <CompanyPage
            company={company}
            shares={owned[open]}
            cash={cash}
            onBuy={buy}
            onBack={() => go("portfolio")}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.ground },
});
