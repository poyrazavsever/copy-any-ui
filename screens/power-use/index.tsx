import { AlbertSans_400Regular } from "@expo-google-fonts/albert-sans/400Regular";
import { AlbertSans_500Medium } from "@expo-google-fonts/albert-sans/500Medium";
import { AlbertSans_700Bold } from "@expo-google-fonts/albert-sans/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { DAY, DEVICES, usedWith } from "./data";
import { DevicesPage } from "./devices";
import { PageTurn, usePages } from "./pages";
import { Tabs } from "./tabs";
import { colors } from "./theme";
import { Today } from "./today";

export type Page = "today" | "devices";

/** Power at home: the sun's day against what the house used, and what is drawing power right now. */
export default function PowerUse({ start = "today" }: { start?: Page }) {
  const [ready] = useFonts({ AlbertSans_400Regular, AlbertSans_500Medium, AlbertSans_700Bold });
  const { page, way, go } = usePages<Page>("today", start);
  const [devices, setDevices] = useState(DEVICES);
  const [hour, setHour] = useState(DAY.now);

  if (!ready) return <View style={styles.screen} />;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "today" && <Today used={usedWith(devices)} hour={hour} onHour={setHour} />}
        {page === "devices" && (
          <DevicesPage
            devices={devices}
            onSwitch={(id) =>
              setDevices((now) =>
                now.map((device) => (device.id === id ? { ...device, on: !device.on } : device)),
              )
            }
          />
        )}
      </PageTurn>
      <Tabs page={page} onPage={(to) => to !== page && go(to)} />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.night },
});
