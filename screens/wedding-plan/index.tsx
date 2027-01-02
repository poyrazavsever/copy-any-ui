import { DMSerifDisplay_400Regular } from "@expo-google-fonts/dm-serif-display/400Regular";
import { HankenGrotesk_400Regular } from "@expo-google-fonts/hanken-grotesk/400Regular";
import { HankenGrotesk_600SemiBold } from "@expo-google-fonts/hanken-grotesk/600SemiBold";
import { useFonts } from "expo-font";
import { useEffect, useState } from "react";
import { BackHandler, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { MOMENTS, SEATS, type TableId, waiting } from "./data";
import { Day } from "./day";
import { Days } from "./days";
import { PageTurn, Tabs } from "./parts";
import { Tables } from "./tables";
import { colors } from "./theme";

export type Page = "days" | "tables" | "day";

const TABS: { id: Page; word: string }[] = [
  { id: "days", word: "Days" },
  { id: "tables", word: "Tables" },
  { id: "day", word: "The day" },
];
const GROUND = { days: colors.white, tables: colors.lilac, day: colors.poppy };
const place = (page: Page) => TABS.findIndex((tab) => tab.id === page);

/** A wedding in three pages: the days left, who sits where, and the day itself. */
export default function WeddingPlan({ start = "days" }: { start?: Page }) {
  const [ready] = useFonts({
    DMSerifDisplay_400Regular,
    HankenGrotesk_400Regular,
    HankenGrotesk_600SemiBold,
  });
  const [page, setPage] = useState<Page>(start || "days");
  const [way, setWay] = useState(0);
  const [done, setDone] = useState<string[]>([]);
  const [seats, setSeats] = useState(SEATS);
  const [table, setTable] = useState<TableId>("poppy");
  const [starts, setStarts] = useState(() => MOMENTS.map((moment) => moment.at));

  const go = (next: Page) => {
    setWay(Math.sign(place(next) - place(page)));
    setPage(next);
  };

  // Android's back button leads to the first page, then out of the app.
  useEffect(() => {
    if (page === "days") return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      setWay(-1);
      setPage("days");
      return true;
    });
    return () => listener.remove();
  }, [page]);

  const backgroundColor = GROUND[page];
  if (!ready) return <View style={{ flex: 1, backgroundColor }} />;

  return (
    <GestureHandlerRootView style={{ flex: 1, overflow: "hidden", backgroundColor }}>
      <PageTurn key={page} way={way}>
        {page === "days" && (
          <Days
            done={done}
            waiting={waiting(seats)}
            onTick={(id) => setDone((now) => [...now, id])}
            onUndo={() => setDone((now) => now.slice(0, -1))}
            onTables={() => go("tables")}
          />
        )}
        {page === "tables" && (
          <Tables seats={seats} onSeats={setSeats} table={table} onTable={setTable} />
        )}
        {page === "day" && <Day starts={starts} onStarts={setStarts} />}
      </PageTurn>
      <Tabs tabs={TABS} open={page} onRed={page === "day"} onWhite={page === "days"} onOpen={go} />
    </GestureHandlerRootView>
  );
}
