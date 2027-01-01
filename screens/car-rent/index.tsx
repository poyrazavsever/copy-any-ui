import { InstrumentSans_500Medium } from "@expo-google-fonts/instrument-sans/500Medium";
import { InstrumentSans_600SemiBold } from "@expo-google-fonts/instrument-sans/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Cars } from "./cars";
import { CARS, type Kind, MARKS, SPAN } from "./data";
import { Days } from "./days";
import { Key } from "./key";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";

export type Page = "cars" | "days" | "key";

/** Choose a car by what fits in, drag the days, walk round it and hold to unlock. */
export default function CarRent({ start = "cars" }: { start?: Page }) {
  const [ready] = useFonts({ InstrumentSans_500Medium, InstrumentSans_600SemiBold });
  const { page, way, go, back } = usePages<Page>(["cars", "days", "key"], start);
  const [kind, setKind] = useState<Kind>("estate");
  const [bike, setBike] = useState(false);
  const [span, setSpan] = useState(SPAN);
  const [marks, setMarks] = useState(MARKS);

  const car = CARS.find((one) => one.id === kind) ?? CARS[0];
  if (!ready) return <GestureHandlerRootView style={styles.screen} />;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "cars" && (
          <Cars
            car={car}
            bike={bike}
            onCar={setKind}
            onBike={() => setBike(!bike)}
            onDays={() => go("days")}
          />
        )}
        {page === "days" && (
          <Days car={car} span={span} onSpan={setSpan} onBook={() => go("key")} onBack={back} />
        )}
        {page === "key" && <Key car={car} marks={marks} onMarks={setMarks} onBack={back} />}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.petrol },
});
