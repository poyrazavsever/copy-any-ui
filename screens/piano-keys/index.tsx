import { BigShoulders_500Medium } from "@expo-google-fonts/big-shoulders/500Medium";
import { BigShoulders_600SemiBold } from "@expo-google-fonts/big-shoulders/600SemiBold";
import { BigShoulders_700Bold } from "@expo-google-fonts/big-shoulders/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { keyOf, OPEN, type Place, pieceOf, SITS, type Speed } from "./data";
import { PageTurn, usePages } from "./pages";
import { PiecePage } from "./piece";
import { Play } from "./play";
import { colors } from "./theme";
import { Weeks } from "./weeks";

export type Page = "play" | "piece" | "weeks";

/** Notes fall onto real keys and wait for your finger, one short part at a time. */
export default function PianoKeys({ start = "play" }: { start?: Page }) {
  const [ready] = useFonts({
    BigShoulders_500Medium,
    BigShoulders_600SemiBold,
    BigShoulders_700Bold,
  });
  const { page, way, go, back } = usePages<Page>("play", start);
  const [place, setPlace] = useState(OPEN);
  const [speed, setSpeed] = useState<Speed>("slow");
  const [repeat, setRepeat] = useState(false);
  const [sits, setSits] = useState(SITS);

  if (!ready) return <View style={styles.screen} />;

  const more = place.part + 1 < pieceOf(place).parts.length;
  const play = (next: Place) => {
    setPlace(next);
    go("play");
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "play" && (
          <Play
            key={keyOf(place)}
            place={place}
            speed={speed}
            repeat={repeat}
            onSpeed={setSpeed}
            onRepeat={() => setRepeat(!repeat)}
            onDone={(slips) => {
              // A part sits once it was played without a slip.
              if (slips === 0 && !sits.includes(keyOf(place))) setSits([...sits, keyOf(place)]);
            }}
            onNext={more ? () => setPlace({ ...place, part: place.part + 1 }) : undefined}
            onClose={() => go("piece")}
          />
        )}
        {page === "piece" && (
          <PiecePage
            place={place}
            sits={sits}
            repeat={repeat}
            onPlace={setPlace}
            onRepeat={() => setRepeat(!repeat)}
            onPlay={() => go("play")}
            onWeeks={() => go("weeks")}
            onBack={back}
          />
        )}
        {page === "weeks" && (
          <Weeks
            sits={sits}
            onBack={back}
            onPlay={(next: Place) => {
              setSpeed("slow");
              play(next);
            }}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.night },
});
