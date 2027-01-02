import { BigShoulders_700Bold } from "@expo-google-fonts/big-shoulders/700Bold";
import { InstrumentSans_500Medium } from "@expo-google-fonts/instrument-sans/500Medium";
import { InstrumentSans_600SemiBold } from "@expo-google-fonts/instrument-sans/600SemiBold";
import { useFonts } from "expo-font";
import { useEffect, useState } from "react";
import { BackHandler, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AddCity } from "./add";
import { homeOf, NOW, ON_CLOCK, PLACES } from "./data";
import { MeetPage } from "./meet";
import { NowPage } from "./now";
import { PAGES, type Page, PageTurn, Tabs } from "./parts";
import { PlacesPage } from "./places";
import { colors } from "./theme";
import { dayOf, momentOf } from "./time";

export type { Page } from "./parts";

const GROUND = { now: colors.ink, meet: colors.white, places: colors.ground };
const ZONE = homeOf(PLACES).zone;
/** The call you had in mind: today at 14:00. */
const FIRST_PICK = momentOf(ZONE, dayOf(ZONE, NOW), 14 * 60);

/** See what time it is for your friends, and find an hour when everyone can talk. */
export default function WorldHours({ start = "now" }: { start?: Page }) {
  const [ready] = useFonts({
    BigShoulders_700Bold,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
  });
  const [{ page, way }, setPage] = useState({ page: start || "now", way: 0 });
  const [places, setPlaces] = useState(PLACES);
  const [adding, setAdding] = useState(false);
  /** The moment the clock shows, and the moment picked for the call. */
  const [at, setAt] = useState(NOW);
  const [pick, setPick] = useState(FIRST_PICK);
  const shown = places.slice(0, ON_CLOCK);
  const home = homeOf(places);

  const go = (to: Page) => {
    setAdding(false);
    setPage({ page: to, way: Math.sign(PAGES.indexOf(to) - PAGES.indexOf(page)) });
  };

  // Android's back button closes the search, leads to the first page, then out of the app.
  useEffect(() => {
    if (page === "now") return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      if (adding) setAdding(false);
      else setPage({ page: "now", way: -1 });
      return true;
    });
    return () => listener.remove();
  }, [page, adding]);

  if (!ready) return <View style={[styles.screen, { backgroundColor: GROUND[page] }]} />;

  return (
    <GestureHandlerRootView style={[styles.screen, { backgroundColor: GROUND[page] }]}>
      <PageTurn key={page} way={way}>
        {page === "now" && <NowPage places={shown} home={home} at={at} onAt={setAt} />}
        {page === "meet" && (
          <MeetPage
            places={shown}
            home={home}
            pick={pick}
            onPick={setPick}
            onPlaces={() => go("places")}
          />
        )}
        {page === "places" &&
          (adding ? (
            <AddCity
              places={places}
              home={home}
              onClose={() => setAdding(false)}
              onAdd={(place) => {
                setPlaces((now) => [...now, place]);
                setAdding(false);
              }}
            />
          ) : (
            <PlacesPage
              places={places}
              home={home}
              onPlaces={setPlaces}
              onAdd={() => setAdding(true)}
            />
          ))}
      </PageTurn>
      <Tabs open={page} onOpen={go} />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, overflow: "hidden" } });
