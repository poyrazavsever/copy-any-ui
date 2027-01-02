import { BigShoulders_700Bold } from "@expo-google-fonts/big-shoulders/700Bold";
import { BigShoulders_800ExtraBold } from "@expo-google-fonts/big-shoulders/800ExtraBold";
import { InstrumentSans_500Medium } from "@expo-google-fonts/instrument-sans/500Medium";
import { InstrumentSans_600SemiBold } from "@expo-google-fonts/instrument-sans/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { CardPage } from "./card";
import { DETAILS, type Hit, LONGEST, NOW, PLAYERS, SCORES } from "./data";
import { HolePage } from "./hole";
import { PageTurn, usePages } from "./pages";
import { type Play, standing } from "./play";
import { RoundPage } from "./round";
import { colors } from "./theme";

export type Page = "hole" | "card" | "round";

const YOU = PLAYERS[0]?.id ?? "you";

/** Aim on a hole seen from above, write down the strokes, and see where they were lost. */
export default function GolfRound({ start = "hole" }: { start?: Page }) {
  const [ready] = useFonts({
    BigShoulders_700Bold,
    BigShoulders_800ExtraBold,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
  });
  const { page, way, go } = usePages<Page>(["hole", "card", "round"], start);
  const [scores, setScores] = useState(SCORES);
  const [details, setDetails] = useState(DETAILS);
  const [play, setPlay] = useState<Play>({ hole: NOW, balls: [] });
  const [longest, setLongest] = useState<Hit>(LONGEST);
  const [booked, setBooked] = useState<string[]>([]);
  if (!ready) return <View style={styles.screen} />;

  const write = (player: string, hole: number, strokes?: number) =>
    setScores((now) => ({
      ...now,
      [player]: Array.from({ length: 9 }, (_, index) =>
        index === hole - 1 ? strokes : now[player]?.[index],
      ),
    }));

  const finish = (putts: number) => {
    const { strokes, wet } = standing(play);
    write(YOU, play.hole, strokes + putts);
    setDetails((now) =>
      Array.from({ length: 9 }, (_, index) =>
        index === play.hole - 1 ? { putts, water: wet } : now[index],
      ),
    );
    setPlay({ hole: Math.min(9, play.hole + 1), balls: [] });
    go("card");
  };

  const open = (hole: number) => {
    // Coming back to the hole you are on keeps the balls you have hit.
    if (hole !== play.hole) setPlay({ hole, balls: [] });
    go("hole");
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "hole" && (
          <HolePage
            key={play.hole}
            play={play}
            onPlay={setPlay}
            onHit={(hit) => setLongest((now) => (hit.metres > now.metres ? hit : now))}
            onFinish={finish}
            onPage={go}
          />
        )}
        {page === "card" && <CardPage scores={scores} onWrite={write} onHole={open} onPage={go} />}
        {page === "round" && (
          <RoundPage
            row={scores[YOU]}
            details={details}
            longest={longest}
            booked={booked}
            onBook={(id) =>
              setBooked((now) =>
                now.includes(id) ? now.filter((one) => one !== id) : [...now, id],
              )
            }
            onPage={go}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.paper },
});
