import { AlbertSans_500Medium } from "@expo-google-fonts/albert-sans/500Medium";
import { AlbertSans_700Bold } from "@expo-google-fonts/albert-sans/700Bold";
import { BigShoulders_800ExtraBold } from "@expo-google-fonts/big-shoulders/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BayPage } from "./bay";
import { bayName, costOf, LONGEST, leftWords, PARKED, PARKS, SPOT, STEP } from "./data";
import { Near } from "./near";
import { PageTurn, usePages } from "./pages";
import { Parked } from "./parked";
import { colors } from "./theme";
import { useLeft } from "./use-left";

export type Page = "near" | "bay" | "parked";

/** Car parks close to you, a bay to drive into, and the time your car may stay. */
export default function ParkingSpot({ start = "near" }: { start?: Page }) {
  const [ready] = useFonts({
    AlbertSans_500Medium,
    AlbertSans_700Bold,
    BigShoulders_800ExtraBold,
  });
  const { page, way, go, jump, back } = usePages<Page>("near", start);
  const [spot, setSpot] = useState(SPOT);
  const [parked, setParked] = useState(start === "parked");
  const [booked, setBooked] = useState(PARKED.booked);
  const [ended, setEnded] = useState<string>();
  const { left, change, stop } = useLeft((PARKED.booked - PARKED.used) * 60);

  const park = PARKS.find((one) => one.id === spot.park);
  if (!ready || !park) return <View style={styles.screen} />;

  const open = (id: string) => {
    // Opens on the first level with a free bay.
    const levels = PARKS.find((one) => one.id === id)?.levels ?? [];
    const level = levels.findIndex((bays) => bays.includes("."));
    setSpot({ park: id, level: Math.max(0, level) });
    setEnded(undefined);
    go("bay");
  };
  const begin = () => {
    setBooked(PARKED.booked);
    change(() => PARKED.booked * 60);
    setParked(true);
    jump("parked");
  };
  const step = (steps: number) => {
    const seconds = steps * STEP * 60;
    // No more than four hours ahead, and never less than what has already passed.
    if (steps === 0 || left + seconds < 0 || left + seconds > LONGEST * 60) return;
    setBooked(booked + steps * STEP);
    change((now) => now + seconds);
  };
  const end = () => {
    stop();
    setParked(false);
    setEnded(`${costOf(park, booked)} paid. Drive safely.`);
    jump("near");
  };

  const { number, word } = leftWords(left);
  const own = left === 0 ? "time is up" : `${number} ${word}`;
  const note = parked
    ? { word: `${bayName(spot.bay ?? 0)}, ${own}`, onPress: () => jump("parked") }
    : ended
      ? { word: ended }
      : undefined;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "near" && <Near note={note} onPark={parked ? () => jump("parked") : open} />}
        {page === "bay" && (
          <BayPage
            park={park}
            spot={spot}
            finding={parked}
            onSpot={setSpot}
            onNext={begin}
            onBack={back}
          />
        )}
        {page === "parked" && (
          <Parked
            park={park}
            spot={spot}
            left={left}
            booked={booked}
            onStep={step}
            onFind={() => go("bay")}
            onEnd={end}
            onList={() => jump("near")}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
