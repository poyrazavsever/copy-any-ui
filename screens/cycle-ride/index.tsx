import { BigShoulders_900Black } from "@expo-google-fonts/big-shoulders/900Black";
import { Geist_500Medium } from "@expo-google-fonts/geist/500Medium";
import { Geist_600SemiBold } from "@expo-google-fonts/geist/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { AfterPage } from "./after";
import { NOW, type RouteId } from "./data";
import { PageTurn, usePages } from "./pages";
import { RidePage } from "./ride";
import { RoutePage } from "./route";
import { colors } from "./theme";
import { trackOf } from "./track";
import { rideAt, useRide } from "./use-ride";

export type Page = "ride" | "route" | "after";

/** For the handlebar: how fast, where to turn, what the road does next. Then the sums of the ride. */
export default function CycleRide({ start = "ride" }: { start?: Page }) {
  const [ready] = useFonts({ BigShoulders_900Black, Geist_500Medium, Geist_600SemiBold });
  const { page, way, go } = usePages<Page>(["ride", "route", "after"], start);
  const [route, setRoute] = useState<RouteId>(NOW.route);
  const [paused, setPaused] = useState(false);
  const { ride, setRide, done } = useRide(route, NOW.km, ready && page === "ride" && !paused);
  /** Opened straight after a ride, that ride was the whole round. */
  const [ridden, setRidden] = useState(trackOf(NOW.route).km);
  if (!ready) return <View style={styles.screen} />;

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "ride" && (
          <RidePage
            route={route}
            ride={ride}
            paused={paused}
            done={done}
            onPause={() => setPaused(!paused)}
            onEnd={() => {
              setRidden(ride.km);
              go("after");
            }}
          />
        )}
        {page === "route" && (
          <RoutePage
            first={route}
            onRide={(id) => {
              setRoute(id);
              setRide(rideAt(id, 0));
              setPaused(false);
              go("ride");
            }}
          />
        )}
        {page === "after" && <AfterPage route={route} km={ridden} onNext={() => go("route")} />}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.asphalt },
});
