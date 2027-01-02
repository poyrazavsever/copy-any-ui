import { FamiljenGrotesk_500Medium } from "@expo-google-fonts/familjen-grotesk/500Medium";
import { FamiljenGrotesk_700Bold } from "@expo-google-fonts/familjen-grotesk/700Bold";
import { useFonts } from "expo-font";
import { useEffect, useState } from "react";
import { BackHandler, StyleSheet, View } from "react-native";
import { Boxes } from "./boxes";
import { BOXES, type Box, DONE, MY_LORRY, OPEN_BOX } from "./data";
import { Days } from "./days";
import { LorryPage } from "./lorry";
import { PAGES, type Page, PageTurn, Tabs } from "./parts";
import { colors } from "./theme";

export type { Page } from "./parts";

const GROUND = { boxes: colors.yellow, lorry: colors.sky, days: colors.white };

/** Moving house: number the boxes, see if they fit the lorry, and do things in time. */
export default function HouseMove({ start = "boxes" }: { start?: Page }) {
  const [ready] = useFonts({ FamiljenGrotesk_500Medium, FamiljenGrotesk_700Bold });
  const [page, setPage] = useState<Page>(start || "boxes");
  const [way, setWay] = useState(0);
  const [boxes, setBoxes] = useState(BOXES);
  const [next, setNext] = useState<Box>({ ...OPEN_BOX, no: BOXES.length + 1 });
  const [lorry, setLorry] = useState(MY_LORRY);
  const [done, setDone] = useState(DONE);

  const go = (to: Page) => {
    setWay(Math.sign(PAGES.indexOf(to) - PAGES.indexOf(page)));
    setPage(to);
  };

  // Android's back button leads to the first page, then out of the app.
  useEffect(() => {
    if (page === "boxes") return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      setWay(-1);
      setPage("boxes");
      return true;
    });
    return () => listener.remove();
  }, [page]);

  /** A new box joins the list; one that was opened again takes its old place. */
  const close = (box: Box) => {
    if (box.no !== next.no) {
      setBoxes((now) => now.map((old) => (old.no === box.no ? box : old)));
      return;
    }
    setBoxes((now) => [...now, box]);
    setNext({ no: box.no + 1, room: box.room, what: "", kg: 10, size: "big" });
  };

  const toggle = (id: string) =>
    setDone((now) => (now.includes(id) ? now.filter((old) => old !== id) : [...now, id]));

  return (
    <View style={[styles.screen, { backgroundColor: GROUND[page] }]}>
      {ready && (
        <>
          <PageTurn key={page} way={way}>
            {page === "boxes" && (
              <Boxes boxes={boxes} next={next} onNext={setNext} onClose={close} />
            )}
            {page === "lorry" && <LorryPage boxes={boxes} lorry={lorry} onLorry={setLorry} />}
            {page === "days" && <Days done={done} onToggle={toggle} />}
          </PageTurn>
          <Tabs open={page} onOpen={go} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, overflow: "hidden" } });
