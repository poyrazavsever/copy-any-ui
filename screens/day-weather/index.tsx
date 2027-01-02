import { BigShoulders_100Thin } from "@expo-google-fonts/big-shoulders/100Thin";
import { BigShoulders_200ExtraLight } from "@expo-google-fonts/big-shoulders/200ExtraLight";
import { DMSans_400Regular } from "@expo-google-fonts/dm-sans/400Regular";
import { DMSans_600SemiBold } from "@expo-google-fonts/dm-sans/600SemiBold";
import { useFonts } from "expo-font";
import { useEffect, useState } from "react";
import { BackHandler, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
// The forecast to replace is in data.ts.
import { inkOn, PLACES, type PlaceId, placeOf, skyAt } from "./data";
import { PageTurn, Tabs } from "./parts";
import { Places } from "./places";
import { colors } from "./theme";
import { Today } from "./today";
import { Week } from "./week";

export type Page = "today" | "week" | "places";

const TABS: { id: Page; word: string }[] = [
  { id: "today", word: "Today" },
  { id: "week", word: "Week" },
  { id: "places", word: "Places" },
];
const spot = (page: Page) => TABS.findIndex((tab) => tab.id === page);

/** The weather of a day as a strip of sky, the week ahead, and three towns. */
export default function DayWeather({ start = "today" }: { start?: Page }) {
  const [ready] = useFonts({
    BigShoulders_100Thin,
    BigShoulders_200ExtraLight,
    DMSans_400Regular,
    DMSans_600SemiBold,
  });
  const [page, setPage] = useState<Page>(start || "today");
  const [way, setWay] = useState(0);
  const [id, setId] = useState<PlaceId>("galway");
  const place = placeOf(id);
  /** The hour you look at, and the day of the week. */
  const [hour, setHour] = useState(place.now);
  const [day, setDay] = useState(place.best);

  const go = (next: Page) => {
    setWay(Math.sign(spot(next) - spot(page)));
    setPage(next);
  };

  // Android's back button leads to today first, then out of the app.
  useEffect(() => {
    if (page === "today") return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      setWay(-1);
      setPage("today");
      return true;
    });
    return () => listener.remove();
  }, [page]);

  const choose = (next: PlaceId) => {
    setId(next);
    setHour(placeOf(next).now);
    setDay(placeOf(next).best);
    go("today");
  };

  const lowest = PLACES[PLACES.length - 1];
  const ground = {
    today: skyAt(place, hour),
    week: colors.paper,
    places: skyAt(lowest, lowest.now),
  }[page];
  if (!ready) return <View style={{ flex: 1, backgroundColor: ground }} />;

  return (
    <GestureHandlerRootView style={{ flex: 1, overflow: "hidden", backgroundColor: ground }}>
      <PageTurn key={page} way={way}>
        {page === "today" && <Today place={place} shown={hour} onHour={setHour} />}
        {page === "week" && <Week place={place} day={day} onDay={setDay} />}
        {page === "places" && <Places chosen={id} onChoose={choose} />}
      </PageTurn>
      <Tabs tabs={TABS} open={page} ink={inkOn(ground)} onOpen={go} />
    </GestureHandlerRootView>
  );
}
