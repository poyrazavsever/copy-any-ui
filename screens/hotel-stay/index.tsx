import { InstrumentSans_400Regular } from "@expo-google-fonts/instrument-sans/400Regular";
import { InstrumentSans_600SemiBold } from "@expo-google-fonts/instrument-sans/600SemiBold";
import { Newsreader_400Regular } from "@expo-google-fonts/newsreader/400Regular";
import { useFonts } from "expo-font";
import { useEffect, useState } from "react";
import { BackHandler, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Bill } from "./bill";
import { billLines, type PlaceId, STAY } from "./data";
import { Home } from "./home";
import { House } from "./house";
import { PageTurn, Tabs } from "./parts";
import { colors } from "./theme";

export type Page = "home" | "house" | "bill";

const TABS: { id: Page; word: string }[] = [
  { id: "home", word: "My room" },
  { id: "house", word: "The house" },
  { id: "bill", word: "Bill" },
];
const place = (page: Page) => TABS.findIndex((tab) => tab.id === page);

/** For guests who are already here: the door, the house and the bill. */
export default function HotelStay({ start = "home" }: { start?: Page }) {
  const [ready] = useFonts({
    InstrumentSans_400Regular,
    InstrumentSans_600SemiBold,
    Newsreader_400Regular,
  });
  const [page, setPage] = useState<Page>(start || "home");
  const [way, setWay] = useState(0);
  const [breakfast, setBreakfast] = useState(3);
  const [booked, setBooked] = useState<PlaceId[]>(["lake"]);
  const [out, setOut] = useState(1);
  const [paid, setPaid] = useState(0);

  const go = (next: Page) => {
    setWay(Math.sign(place(next) - place(page)));
    setPage(next);
  };

  // Android's back button leads to the room first, then out of the app.
  useEffect(() => {
    if (page === "home") return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      setWay(-1);
      setPage("home");
      return true;
    });
    return () => listener.remove();
  }, [page]);

  const dark = page !== "home";
  const backgroundColor = page === "house" ? colors.olive : colors.sand;
  if (!ready) return <View style={{ flex: 1, backgroundColor }} />;

  const toggle = (id: PlaceId) =>
    setBooked((now) => (now.includes(id) ? now.filter((other) => other !== id) : [...now, id]));
  const checkOut = STAY.checkOut[out];
  const lines = billLines(booked, checkOut);

  return (
    <GestureHandlerRootView style={{ flex: 1, overflow: "hidden", backgroundColor }}>
      <PageTurn key={page} way={way}>
        {page === "home" && (
          <Home breakfast={breakfast} onBreakfast={setBreakfast} leavesAt={checkOut.time} />
        )}
        {page === "house" && <House booked={booked} onToggle={toggle} />}
        {page === "bill" && (
          <Bill lines={lines} paid={paid} onPay={setPaid} out={out} onOut={setOut} />
        )}
      </PageTurn>
      <Tabs tabs={TABS} open={page} dark={dark} onOpen={go} />
    </GestureHandlerRootView>
  );
}
