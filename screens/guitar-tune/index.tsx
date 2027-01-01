import { Sora_400Regular } from "@expo-google-fonts/sora/400Regular";
import { Sora_600SemiBold } from "@expo-google-fonts/sora/600SemiBold";
import { Syne_800ExtraBold } from "@expo-google-fonts/syne/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Chords } from "./chords";
import { fits, hear, TUNINGS, type Tuning } from "./data";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Tune } from "./tune";
import { Ways } from "./ways";

export type Page = "tune" | "ways" | "chords";

const NOTHING_PLAYED = [0, 0, 0, 0, 0, 0];
/** When the sample opens, the two thick strings are done and the D string is next. */
const SAMPLE = { plays: [3, 2, 0, 0, 0, 0], string: 2, tuning: TUNINGS[0] as Tuning };

/** Pull six strings straight, in the tuning you like, then learn your first chords. */
export default function GuitarTune({ start = "tune" }: { start?: Page }) {
  const [ready] = useFonts({ Sora_400Regular, Sora_600SemiBold, Syne_800ExtraBold });
  const { page, way, go, back } = usePages<Page>("tune", start);
  const [tuning, setTuning] = useState(SAMPLE.tuning);
  const [string, setString] = useState(SAMPLE.string);
  /** How often each string was played. The sample input answers from this. */
  const [plays, setPlays] = useState(SAMPLE.plays);

  if (!ready) return <View style={styles.screen} />;

  const cents = plays.map((count, index) => hear(index, count));
  const play = () => setPlays(plays.map((count, index) => (index === string ? count + 1 : count)));

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "tune" && (
          <Tune
            tuning={tuning}
            cents={cents}
            plays={plays}
            string={string}
            onString={(next) => (next === string ? play() : setString(next))}
            onPlay={play}
            onWays={() => go("ways")}
            onChords={() => go("chords")}
          />
        )}
        {page === "ways" && (
          <Ways
            tuning={tuning}
            done={cents.every(fits)}
            onBack={back}
            onTune={(next) => {
              if (next.id !== tuning.id) {
                setTuning(next);
                setPlays(NOTHING_PLAYED);
                setString(0);
              }
              go("tune");
            }}
          />
        )}
        {page === "chords" && <Chords tuning={tuning} onBack={back} onWays={() => go("ways")} />}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.night },
});
