import { Nunito_600SemiBold } from "@expo-google-fonts/nunito/600SemiBold";
import { Nunito_800ExtraBold } from "@expo-google-fonts/nunito/800ExtraBold";
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useState } from "react";
import { BackHandler, StyleSheet, View } from "react-native";
import { BrushPage } from "./brush";
import {
  BRUSHED,
  findPerson,
  type Half,
  MARKS,
  PEOPLE,
  type PersonId,
  QUESTIONS,
  TODAY,
} from "./data";
import { FULL, QUARTER } from "./jaw";
import { PAGES, type Page, PageTurn, Tabs } from "./parts";
import { colors } from "./theme";
import { VisitsPage } from "./visits";
import { WeekPage } from "./week";

export type { Page } from "./parts";

const GROUND = { brush: colors.sea, week: colors.white, visits: colors.white };

/** Brush for two minutes, see the family's week, and remember what to ask the dentist. */
export default function ToothTime({ start = "brush" }: { start?: Page }) {
  const [ready] = useFonts({ Nunito_600SemiBold, Nunito_800ExtraBold });
  const [{ page, way }, setPage] = useState({ page: start || "brush", way: 0 });
  const [who, setWho] = useState<PersonId>("selma");
  const [brushed, setBrushed] = useState(BRUSHED);
  const [running, setRunning] = useState(false);
  const [marks, setMarks] = useState(MARKS);
  const [questions, setQuestions] = useState(QUESTIONS);
  const person = findPerson(who);
  const seconds = brushed[who];

  const go = (to: Page) =>
    setPage({ page: to, way: Math.sign(PAGES.indexOf(to) - PAGES.indexOf(page)) });

  // Android's back button leads to the first page, then out of the app.
  useEffect(() => {
    if (page === "brush") return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      setPage({ page: "brush", way: -1 });
      return true;
    });
    return () => listener.remove();
  }, [page]);

  const mark = useCallback((id: PersonId, half: Half, day: number, on: boolean) => {
    setMarks((now) => ({
      ...now,
      [id]: { ...now[id], [half]: now[id][half].map((old, at) => (at === day ? on : old)) },
    }));
  }, []);

  // The clock goes on while you look at another page. To keep the screen on, add expo-keep-awake.
  useEffect(() => {
    if (!running) return;
    const tick = setTimeout(() => {
      const now = seconds + 1;
      setBrushed((all) => ({ ...all, [who]: now }));
      // A tap in the hand says: next quarter. Not every device can do it.
      if (now % QUARTER === 0) Haptics.selectionAsync().catch(() => {});
      if (now < FULL) return;
      setRunning(false);
      mark(who, "evening", TODAY, true);
    }, 1000);
    return () => clearTimeout(tick);
  }, [running, seconds, who, mark]);

  const pick = (id: PersonId) => {
    if (id === who) return;
    setRunning(false);
    setWho(id);
  };

  const toggle = (id: PersonId, half: Half, day: number) => {
    const on = !marks[id][half][day];
    mark(id, half, day, on);
    // Taking back this evening also takes back the two minutes.
    if (!on && half === "evening" && day === TODAY) setBrushed((all) => ({ ...all, [id]: 0 }));
  };

  if (!ready) return <View style={[styles.screen, { backgroundColor: GROUND[page] }]} />;

  return (
    <View style={[styles.screen, { backgroundColor: GROUND[page] }]}>
      <PageTurn key={page} way={way}>
        {page === "brush" && (
          <BrushPage
            key={who}
            person={person}
            seconds={seconds}
            running={running}
            next={PEOPLE.find(({ id }) => id !== who && !marks[id].evening[TODAY])}
            onPerson={pick}
            onRun={setRunning}
            onAgain={() => {
              setRunning(false);
              setBrushed((all) => ({ ...all, [who]: 0 }));
            }}
            onWeek={() => go("week")}
          />
        )}
        {page === "week" && <WeekPage marks={marks} onMark={toggle} />}
        {page === "visits" && (
          <VisitsPage
            person={person}
            questions={questions.filter((one) => one.who === who)}
            onPerson={pick}
            onAsked={(id) =>
              setQuestions((now) =>
                now.map((one) => (one.id === id ? { ...one, asked: !one.asked } : one)),
              )
            }
            onAdd={(text) =>
              setQuestions((now) => [...now, { id: now.length + 1, who, text, asked: false }])
            }
          />
        )}
      </PageTurn>
      <Tabs open={page} ground={GROUND[page]} onOpen={go} />
    </View>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, overflow: "hidden" } });
