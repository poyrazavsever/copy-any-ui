import { Geist_400Regular } from "@expo-google-fonts/geist/400Regular";
import { Geist_500Medium } from "@expo-google-fonts/geist/500Medium";
import { Geist_600SemiBold } from "@expo-google-fonts/geist/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { LATEST } from "./data";
import { Heart } from "./heart";
import { PageTurn, usePages } from "./pages";
import { TabBar } from "./parts";
import { Sleep } from "./sleep";
import { colors } from "./theme";
import { Today } from "./today";

export type Page = "today" | "sleep" | "heart";

/** Three readings of one day; sleep and heart open into a chart you can run a finger over. */
export default function BodyStats({ start = "today" }: { start?: Page }) {
  const [ready] = useFonts({ Geist_400Regular, Geist_500Medium, Geist_600SemiBold });
  const { page, way, go } = usePages<Page>("today", start);
  /** Where you left each chart: minutes into the night, ten-minute steps into the day. */
  const [minute, setMinute] = useState(188);
  const [moment, setMoment] = useState(LATEST);

  if (!ready) return <View style={styles.screen} />;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <View style={styles.page}>
        <PageTurn key={page} way={way}>
          {page === "today" && <Today onOpen={go} />}
          {page === "sleep" && <Sleep minute={minute} onMinute={setMinute} />}
          {page === "heart" && <Heart moment={moment} onMoment={setMoment} />}
        </PageTurn>
      </View>
      <TabBar page={page} onOpen={go} />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.night },
  page: { flex: 1 },
});
