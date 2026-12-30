import { Epilogue_500Medium } from "@expo-google-fonts/epilogue/500Medium";
import { Epilogue_700Bold } from "@expo-google-fonts/epilogue/700Bold";
import { Epilogue_900Black } from "@expo-google-fonts/epilogue/900Black";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { COFFEE, POINTS, pointsFor, RECEIPTS } from "./data";
import { PageTurn, usePages } from "./pages";
import { Points } from "./points";
import { ReceiptPage } from "./receipt";
import { Start } from "./start";
import { colors } from "./theme";

export type Page = "start" | "receipt" | "points";

/** Scan a receipt, watch it print and count, and trade the points for something good. */
export default function ReceiptPoints({ start = "start" }: { start?: Page }) {
  const [ready] = useFonts({ Epilogue_500Medium, Epilogue_700Bold, Epilogue_900Black });
  const { page, way, go } = usePages<Page>("start", start);
  const [points, setPoints] = useState(POINTS);
  const [scan, setScan] = useState(0);
  const [claimed, setClaimed] = useState(false);

  const receipt = RECEIPTS[scan % RECEIPTS.length];
  if (!ready || !receipt) return <View style={styles.screen} />;

  const add = () => {
    setPoints(points + receipt.lines.reduce((sum, line) => sum + pointsFor(line.cents), 0));
    setScan(scan + 1);
    go("points");
  };
  const claim = () => {
    if (claimed || points < COFFEE.points) return;
    setPoints(points - COFFEE.points);
    setClaimed(true);
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "start" && (
          <Start onScan={() => go("receipt")} onPoints={() => go("points")} points={points} />
        )}
        {page === "receipt" && (
          <ReceiptPage receipt={receipt} onAdd={add} onBack={() => go("start")} />
        )}
        {page === "points" && (
          <Points
            points={points}
            claimed={claimed}
            onClaim={claim}
            onScan={() => go("receipt")}
            onBack={() => go("start")}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
