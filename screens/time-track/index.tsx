import { Sora_400Regular } from "@expo-google-fonts/sora/400Regular";
import { Sora_600SemiBold } from "@expo-google-fonts/sora/600SemiBold";
import { Sora_700Bold } from "@expo-google-fonts/sora/700Bold";
import { useFonts } from "expo-font";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { DAY, NOW, PIECES, type Piece, RUNNING, type Running, round, STEP } from "./data";
import { Fix } from "./fix";
import { colors } from "./theme";
import { Today } from "./today";
import { PageTurn, usePages } from "./trail";
import { Week } from "./week";

export type Page = "today" | "fix" | "week";

/** Hours for clients on a measure tape: start and stop, pull the ends right, see what the week is worth. */
export default function TimeTrack({ start = "today" }: { start?: Page }) {
  const [ready] = useFonts({ Sora_400Regular, Sora_600SemiBold, Sora_700Bold });
  const { page, way, go, back } = usePages<Page>("today", start);
  const [pieces, setPieces] = useState(PIECES);
  const [running, setRunning] = useState<Running | null>(RUNNING);
  const [now, setNow] = useState(NOW);
  const [open, setOpen] = useState<Piece>(PIECES[0] as Piece);
  const [made, setMade] = useState(0);

  const runs = running !== null;
  // The sample clock counts on from NOW. In your app read the real time here instead.
  useEffect(() => {
    if (!runs) return;
    const clock = setInterval(() => setNow((was) => was + 1), 1000);
    return () => clearInterval(clock);
  }, [runs]);

  if (!ready) return <View style={styles.screen} />;

  /** Puts pieces on the tape in the order of the day. */
  const put = (rest: Piece[], parts: Omit<Piece, "id">[]) => {
    const fresh = parts.map((part, index) => ({ ...part, id: 100 + made + index }));
    setPieces([...rest, ...fresh].sort((a, b) => a.start - b.start));
    setMade(made + parts.length);
  };
  const others = pieces.filter((one) => one.id !== open.id);
  const until = running ? Math.floor(running.from / 60 / STEP) * STEP : Math.ceil(now / 60);

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "today" && (
          <Today
            pieces={pieces}
            running={running}
            now={now}
            onFix={(piece) => {
              setOpen(piece);
              go("fix");
            }}
            onStart={(who) => setRunning({ who, from: now })}
            onStop={() => {
              if (!running) return;
              // Written down on five minutes, never on top of the piece before it.
              const last = pieces[pieces.length - 1]?.end ?? DAY.from;
              const from = Math.max(last, round(running.from / 60));
              put(pieces, [
                { who: running.who, start: from, end: Math.max(from + STEP, round(now / 60)) },
              ]);
              setRunning(null);
            }}
            onWeek={() => go("week")}
          />
        )}
        {page === "fix" && (
          <Fix
            piece={open}
            low={Math.max(
              DAY.from,
              ...others.filter((one) => one.end <= open.start).map((one) => one.end),
            )}
            high={Math.min(
              Math.max(until, open.end),
              ...others.filter((one) => one.start >= open.end).map((one) => one.start),
            )}
            onKeep={(parts) => {
              put(others, parts);
              back();
            }}
            onRemove={() => {
              setPieces(others);
              back();
            }}
            onBack={back}
          />
        )}
        {page === "week" && <Week pieces={pieces} running={runs} onBack={back} />}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.air },
});
