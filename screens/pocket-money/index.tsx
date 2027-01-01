import { Nunito_600SemiBold } from "@expo-google-fonts/nunito/600SemiBold";
import { Nunito_800ExtraBold } from "@expo-google-fonts/nunito/800ExtraBold";
import { Nunito_900Black } from "@expo-google-fonts/nunito/900Black";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { add, ENTRIES, JOBS, type JobState, type Piece, PURSE, pieces, TODAY, WISH } from "./data";
import { Jobs } from "./jobs";
import { PageTurn, usePages } from "./pages";
import { Purse } from "./purse";
import { Tabs } from "./tabs";
import { colors } from "./theme";
import { Wish } from "./wish";

export type Page = "purse" | "wish" | "jobs";

const KITE = "Saved for the kite";

/** Pocket money you can see: coins in a purse, one wish, and three jobs agreed at home. */
export default function PocketMoney({ start = "purse" }: { start?: Page }) {
  const [ready] = useFonts({ Nunito_600SemiBold, Nunito_800ExtraBold, Nunito_900Black });
  const { page, way, go } = usePages<Page>("purse", start);
  const [purse, setPurse] = useState(PURSE);
  /** Money that came in while the purse was out of sight. It drops in when you look. */
  const [fresh, setFresh] = useState<number[]>([]);
  const [entries, setEntries] = useState(ENTRIES);
  const [saved, setSaved] = useState(WISH.saved);
  const [jobs, setJobs] = useState(JOBS);
  const [nextId, setNextId] = useState(100);
  if (!ready) return <View style={styles.screen} />;

  const write = (text: string, cents: number) =>
    setEntries((now) => {
      const last = now[0];
      // Ten coins for the kite are one line, not ten.
      if (last?.text === text && text === KITE) {
        const sum = last.cents + cents;
        return sum === 0 ? now.slice(1) : [{ ...last, cents: sum }, ...now.slice(1)];
      }
      return [{ id: (last?.id ?? 0) + 1, text, when: TODAY, cents }, ...now];
    });

  const putIn = (cents: number) => {
    const more = pieces(cents, nextId);
    setNextId(nextId + more.length);
    setPurse([...purse, ...more]);
    setFresh([...fresh, ...more.map((one) => one.id)]);
  };

  const takeOut = (gone: Piece[]) => {
    setPurse(purse.filter((one) => !gone.includes(one)));
    write("Took out to spend", -add(gone));
  };

  const save = () => {
    const coin = purse.find((one) => one.cents === 100);
    if (coin) setPurse(purse.filter((one) => one !== coin));
    else {
      // No single euro left: someone changes a bigger one.
      const changed = pieces(add(purse) - 100, nextId);
      setNextId(nextId + changed.length);
      setPurse(changed);
    }
    setSaved(saved + 1);
    write(KITE, -100);
  };

  const unsave = () => {
    setSaved(saved - 1);
    putIn(100);
    write(KITE, 100);
  };

  const mark = (id: number, state: JobState) => {
    const job = jobs.find((one) => one.id === id);
    if (!job) return;
    setJobs(jobs.map((one) => (one.id === id ? { ...one, state } : one)));
    if (state === "paid") {
      putIn(job.cents);
      write(job.done, job.cents);
    }
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "purse" && (
          <Purse
            purse={purse}
            fresh={fresh}
            entries={entries}
            onSeen={() => setFresh([])}
            onTakeOut={takeOut}
          />
        )}
        {page === "wish" && (
          <Wish saved={saved} purse={add(purse)} onSave={save} onUnsave={unsave} />
        )}
        {page === "jobs" && <Jobs jobs={jobs} onMark={mark} />}
      </PageTurn>
      <Tabs page={page} onOpen={go} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
