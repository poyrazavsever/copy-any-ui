import { Sora_400Regular } from "@expo-google-fonts/sora/400Regular";
import { Sora_500Medium } from "@expo-google-fonts/sora/500Medium";
import { Sora_600SemiBold } from "@expo-google-fonts/sora/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { Share, StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import type { From, Pace } from "./data";
import { Flight } from "./flight";
import { Gate } from "./gate";
import { PageTurn, usePages } from "./pages";
import { Pickup } from "./pickup";
import { colors } from "./theme";

export type Page = "flight" | "gate" | "pickup";

/** Follow your flight, make the next gate, and tell the one who picks you up. */
export default function FlightStatus({ start = "flight" }: { start?: Page }) {
  const [ready] = useFonts({ Sora_400Regular, Sora_500Medium, Sora_600SemiBold });
  const { page, way, go, back } = usePages<Page>(["flight", "gate", "pickup"], start);
  const [pace, setPace] = useState<Pace>("easy");
  const [reminded, setReminded] = useState(false);
  const [from, setFrom] = useState<From>("home");
  const [sent, setSent] = useState(false);
  if (!ready) return <GestureHandlerRootView style={styles.screen} />;

  const send = (message: string) =>
    Share.share({ message })
      .then((result) => setSent(result.action !== Share.dismissedAction))
      .catch(() => undefined);

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "flight" && <Flight onGate={() => go("gate")} onPickup={() => go("pickup")} />}
        {page === "gate" && (
          <Gate
            pace={pace}
            onPace={setPace}
            reminded={reminded}
            onRemind={() => setReminded(true)}
            onBack={back}
          />
        )}
        {page === "pickup" && (
          <Pickup from={from} onFrom={setFrom} sent={sent} onSend={send} onBack={back} />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.sky },
});
