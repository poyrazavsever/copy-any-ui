import { Manrope_200ExtraLight } from "@expo-google-fonts/manrope/200ExtraLight";
import { Manrope_300Light } from "@expo-google-fonts/manrope/300Light";
import { Manrope_500Medium } from "@expo-google-fonts/manrope/500Medium";
import { Manrope_700Bold } from "@expo-google-fonts/manrope/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { DAY, INTO, REASONS, SLIPS } from "./data";
import { Days } from "./days";
import { PageTurn, usePages } from "./pages";
import { Reasons } from "./reasons";
import { colors } from "./theme";
import { Urge } from "./urge";

export type Page = "days" | "urge" | "reasons";

/** A view that clears with every smoke free day, a wave to ride out an urge, and your reasons. */
export default function SmokeFree({ start = "days" }: { start?: Page }) {
  const [ready] = useFonts({
    Manrope_200ExtraLight,
    Manrope_300Light,
    Manrope_500Medium,
    Manrope_700Bold,
  });
  const { page, way, go, back } = usePages<Page>("days", start);
  const [into, setInto] = useState(start === "urge" ? INTO : 0);
  const [slips, setSlips] = useState(SLIPS);
  const [reasons, setReasons] = useState(REASONS);

  // A new urge is a new wave. Only a look at your reasons lets it go on where it was.
  const open = (to: "urge" | "reasons") => {
    setInto(0);
    go(to);
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      {ready && (
        <PageTurn key={page} way={way}>
          {page === "days" && <Days day={DAY} slips={slips} onOpen={open} />}
          {page === "urge" && (
            <Urge
              into={into}
              onDays={() => go("days")}
              onReasons={(at) => {
                setInto(at);
                go("reasons");
              }}
            />
          )}
          {page === "reasons" && (
            <Reasons
              day={DAY}
              slips={slips}
              reasons={reasons}
              onReasons={setReasons}
              onSlip={(why) => setSlips([...slips, { day: DAY, why }])}
              onBack={back}
            />
          )}
        </PageTurn>
      )}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.paper },
});
