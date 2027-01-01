import { Lexend_400Regular } from "@expo-google-fonts/lexend/400Regular";
import { Lexend_600SemiBold } from "@expo-google-fonts/lexend/600SemiBold";
import { Lexend_800ExtraBold } from "@expo-google-fonts/lexend/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DINNER, type Spot } from "./data";
import { Hob } from "./hob";
import { Meal } from "./meal";
import { PageTurn, usePages } from "./pages";
import { colors, fonts, tight } from "./theme";
import { Times } from "./times";
import { useHob } from "./use-hob";

export type Page = "hob" | "meal" | "times";

const TABS: { page: Page; name: string }[] = [
  { page: "hob", name: "Hob" },
  { page: "meal", name: "Meal" },
  { page: "times", name: "Times" },
];

/** Four pans, four clocks. Turn a ring to set it, or let the meal say when each thing goes on. */
export default function PanTimers({ start = "hob" }: { start?: Page }) {
  const [ready] = useFonts({ Lexend_400Regular, Lexend_600SemiBold, Lexend_800ExtraBold });
  const insets = useSafeAreaInsets();
  const { page, way, go } = usePages<Page>("hob", start);
  const hob = useHob();
  const [picked, setPicked] = useState<Spot>("front-left");
  const [dinner, setDinner] = useState(DINNER);
  const ground = { backgroundColor: page === "meal" ? colors.night : colors.tomato };
  if (!ready) return <View style={[styles.screen, ground]} />;

  return (
    <GestureHandlerRootView style={[styles.screen, ground]}>
      <PageTurn key={page} way={way}>
        {page === "hob" && <Hob hob={hob} picked={picked} onPick={setPicked} />}
        {page === "meal" && (
          <Meal
            rings={hob.rings}
            dinner={dinner}
            onDinner={setDinner}
            onStart={() => {
              hob.together();
              go("hob");
            }}
            onTimes={() => go("times")}
          />
        )}
        {page === "times" && (
          <Times
            rings={hob.rings}
            picked={picked}
            onPick={setPicked}
            onPut={(food) => {
              hob.put(picked, food);
              go("hob");
            }}
          />
        )}
      </PageTurn>
      <View role="tablist" style={[styles.tabs, { paddingBottom: Math.max(insets.bottom - 6, 6) }]}>
        {TABS.map((tab) => {
          const on = tab.page === page;
          return (
            <Pressable
              key={tab.page}
              role="tab"
              aria-selected={on}
              onPress={() => !on && go(tab.page)}
              style={({ pressed }) => [styles.tab, pressed && { opacity: 0.6 }]}
            >
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.tabWord, on && { fontFamily: fonts.strong, color: colors.white }]}
              >
                {tab.name}
              </Text>
              <View style={[styles.mark, on && { backgroundColor: colors.white }]} />
            </Pressable>
          );
        })}
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden" },
  tabs: { flexDirection: "row", paddingHorizontal: 20 },
  tab: { flex: 1, minHeight: 50, alignItems: "center", justifyContent: "center", gap: 5 },
  tabWord: { ...tight, fontFamily: fonts.body, fontSize: 17, color: colors.onTomato },
  mark: { width: 28, height: 4, borderRadius: 2 },
});
