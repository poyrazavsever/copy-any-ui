import { Geist_400Regular } from "@expo-google-fonts/geist/400Regular";
import { Geist_500Medium } from "@expo-google-fonts/geist/500Medium";
import { Geist_600SemiBold } from "@expo-google-fonts/geist/600SemiBold";
import { useFonts } from "expo-font";
import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Choose } from "./choose";
import { CARS, type CarKind, type Pay, PLACES } from "./data";
import { PageTurn, usePages } from "./pages";
import { Ride } from "./ride";
import { makeRoute } from "./route";
import { colors } from "./theme";
import { Where } from "./where";

export type Page = "where" | "choose" | "ride";

/** Say where to, pick a car, and watch it drive there. */
export default function TaxiRide({ start = "where" }: { start?: Page }) {
  const [ready] = useFonts({ Geist_400Regular, Geist_500Medium, Geist_600SemiBold });
  const { page, way, go, back } = usePages<Page>(["where", "choose", "ride"], start);
  const [goal, setGoal] = useState(PLACES[0]?.id);
  const [car, setCar] = useState<CarKind>("saloon");
  const [pay, setPay] = useState<Pay>("card");

  const place = PLACES.find((one) => one.id === goal) ?? PLACES[0];
  const route = useMemo(() => makeRoute(place?.way ?? []), [place]);
  if (!ready || !place) return <View style={styles.screen} />;
  const away = CARS.find((one) => one.id === car)?.away ?? 0;

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "where" && (
          <Where
            onPlace={(id) => {
              setGoal(id);
              go("choose");
            }}
          />
        )}
        {page === "choose" && (
          <Choose
            place={place}
            route={route}
            car={car}
            pay={pay}
            onCar={setCar}
            onPay={setPay}
            onRide={() => go("ride")}
            onBack={back}
          />
        )}
        {page === "ride" && (
          <Ride
            place={place}
            route={route}
            fare={place.fare[car]}
            kind={car}
            pay={pay}
            arrival={away + place.minutes}
            first={way === 0 ? 5 : 0}
            onDone={() => go("where")}
            onCancel={back}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.night },
});
