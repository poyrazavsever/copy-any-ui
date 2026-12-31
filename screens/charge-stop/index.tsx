import { Sora_400Regular } from "@expo-google-fonts/sora/400Regular";
import { Sora_500Medium } from "@expo-google-fonts/sora/500Medium";
import { Sora_600SemiBold } from "@expo-google-fonts/sora/600SemiBold";
import { useFonts } from "expo-font";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Charging } from "./charging";
import { FRESH, SAMPLE, type Session, STATIONS, stationOf } from "./data";
import { Done } from "./done";
import { Near } from "./near";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";

export type Page = "near" | "charging" | "done";

/** Charging an electric car: find a free plug, watch it fill, get the receipt. */
export default function ChargeStop({ start = "near" }: { start?: Page }) {
  const [ready] = useFonts({ Sora_400Regular, Sora_500Medium, Sora_600SemiBold });
  const { page, way, go } = usePages<Page>("near", start);
  const [session, setSession] = useState<Session | null>(
    start === "charging" || start === "done" ? SAMPLE[start] : null,
  );
  const [picked, setPicked] = useState(STATIONS[0]?.id ?? "");
  const running = session !== null && session.now < session.limit && page !== "done";

  // Stands in for the charger: one percent every second and a half. Replace with real readings.
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(
      () => setSession((now) => now && { ...now, now: Math.min(now.limit, now.now + 1) }),
      1500,
    );
    return () => clearInterval(timer);
  }, [running]);

  if (!ready) return <View style={styles.screen} />;

  const station = stationOf(session?.station ?? "");

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "near" && (
          <Near
            picked={picked}
            charging={station}
            onPick={setPicked}
            onStart={() => {
              if (!session) setSession({ station: picked, now: FRESH.start, ...FRESH });
              go("charging");
            }}
          />
        )}
        {page === "charging" && session && station && (
          <Charging
            session={session}
            station={station}
            rise={way === 1}
            onLimit={(limit) => setSession({ ...session, limit })}
            onStop={() => go("done")}
            onBack={() => go("near")}
          />
        )}
        {page === "done" && session && station && (
          <Done
            session={session}
            station={station}
            onClose={() => {
              setSession(null);
              go("near");
            }}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.graphite },
});
