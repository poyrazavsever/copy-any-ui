import { Nunito_500Medium } from "@expo-google-fonts/nunito/500Medium";
import { Nunito_700Bold } from "@expo-google-fonts/nunito/700Bold";
import { Nunito_800ExtraBold } from "@expo-google-fonts/nunito/800ExtraBold";
import { useFonts } from "expo-font";
import { useCallback, useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { DONE, FEEL, MOVES, NOTES, OPEN, WEEKS } from "./data";
import { Move } from "./move";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Today } from "./today";
import { Weeks } from "./weeks";

export type Page = "today" | "move" | "weeks";

/** The exercises your physio gave you, a leg that shows the pace, and a bend that grows. */
export default function KneeMoves({ start = "today" }: { start?: Page }) {
  const [ready] = useFonts({ Nunito_500Medium, Nunito_700Bold, Nunito_800ExtraBold });
  const { page, way, go, back } = usePages<Page>("today", start);
  const [done, setDone] = useState(start === "move" ? ["slide", "raise"] : DONE);
  const [open, setOpen] = useState(OPEN);
  const [feel, setFeel] = useState(FEEL);
  const [weeks, setWeeks] = useState(WEEKS);
  const [notes, setNotes] = useState(NOTES);

  const move = MOVES.find((one) => one.id === open.id) ?? MOVES[0];
  const next = MOVES.find((one) => one.id !== open.id && !done.includes(one.id));
  const begin = (id: string) => setOpen({ id, at: 0 });
  const finish = useCallback(
    () => setDone((now) => (now.includes(open.id) ? now : [...now, open.id])),
    [open.id],
  );

  return (
    <GestureHandlerRootView style={styles.screen}>
      {ready && (
        <PageTurn key={page === "move" ? open.id : page} way={way}>
          {page === "today" && (
            <Today
              done={done}
              feel={feel}
              bend={weeks[weeks.length - 1]?.bend ?? 0}
              onFeel={setFeel}
              onOpen={(id) => {
                begin(id);
                go("move");
              }}
              onWeeks={() => go("weeks")}
            />
          )}
          {page === "move" && move && (
            <Move
              move={move}
              from={open.at}
              next={next}
              onDone={finish}
              onNext={() => next && begin(next.id)}
              onNote={() => go("weeks")}
              onBack={back}
            />
          )}
          {page === "weeks" && (
            <Weeks
              weeks={weeks}
              notes={notes}
              feel={feel}
              onBend={(bend) =>
                setWeeks(
                  weeks.map((week, index) =>
                    index === weeks.length - 1 ? { ...week, bend } : week,
                  ),
                )
              }
              onNote={(note) => setNotes([...notes, note])}
              onBack={back}
            />
          )}
        </PageTurn>
      )}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.lilac },
});
