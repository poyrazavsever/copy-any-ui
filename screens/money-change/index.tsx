import { FamiljenGrotesk_500Medium } from "@expo-google-fonts/familjen-grotesk/500Medium";
import { FamiljenGrotesk_700Bold } from "@expo-google-fonts/familjen-grotesk/700Bold";
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { BackHandler, StyleSheet, View } from "react-native";
import { ChangePage, type Side } from "./change";
import { type Code, FIRST, SPENDS } from "./data";
import { type Key, press } from "./keypad";
import { cents, convert } from "./money";
import { Arrive, PAGES, type Page } from "./parts";
import { Picker } from "./picker";
import { TablePage } from "./table";
import { colors, GROUND } from "./theme";
import { TripPage } from "./trip";

export type { Page } from "./parts";

const plain = (amount: number) => String(cents(amount));

/** Foreign prices at a glance, and what the trip has cost so far. Works without a network. */
export default function MoneyChange({ start = "change" }: { start?: Page }) {
  const [ready] = useFonts({ FamiljenGrotesk_500Medium, FamiljenGrotesk_700Bold });
  const [{ page, way }, setPage] = useState({ page: start || "change", way: 0 });
  const [pair, setPair] = useState<Record<Side, Code>>({ top: FIRST.top, bottom: FIRST.bottom });
  const [side, setSide] = useState<Side>(FIRST.side);
  const [text, setText] = useState<string>(FIRST.text);
  const [fresh, setFresh] = useState(true);
  const [picking, setPicking] = useState<Side | null>(null);
  const [adding, setAdding] = useState(false);
  const [spends, setSpends] = useState(SPENDS);

  const away: Side = side === "top" ? "bottom" : "top";
  const value = Number(text);
  const followed = convert(value, pair[side], pair[away]);
  const amounts =
    side === "top" ? { top: value, bottom: followed } : { top: followed, bottom: value };

  // The trip page shows the country of the pair; the euro stands for home.
  const legSide: Side = pair.bottom === "EUR" ? "top" : "bottom";
  const leg = pair[legSide];
  const other = pair[legSide === "top" ? "bottom" : "top"];

  const go = (to: Page) =>
    setPage({ page: to, way: Math.sign(PAGES.indexOf(to) - PAGES.indexOf(page)) });

  // Android's back button closes what is open, leads to the first page, then out of the app.
  useEffect(() => {
    if (page === "change" && !picking) return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      if (picking) setPicking(null);
      else if (adding) setAdding(false);
      else setPage({ page: "change", way: -1 });
      return true;
    });
    return () => listener.remove();
  }, [page, picking, adding]);

  const typeIn = (next: Side) => {
    if (next === side) return;
    setSide(next);
    setText(plain(amounts[next]));
    setFresh(true);
  };

  const key = (pressed: Key) => {
    Haptics.selectionAsync().catch(() => {});
    setText(press(text, pressed, fresh));
    setFresh(false);
  };

  // The number you typed stays where it is; only the currencies change places.
  const swap = () => setPair({ top: pair.bottom, bottom: pair.top });

  const pick = (code: Code) => {
    if (picking && code === pair[picking === "top" ? "bottom" : "top"]) swap();
    else if (picking) setPair({ ...pair, [picking]: code });
    setPicking(null);
  };

  const pickLeg = (code: Code) => {
    if (code === leg) return;
    if (code === other) setPair({ top: "EUR", bottom: code });
    else setPair({ ...pair, [legSide]: code });
  };

  const ground = page === "trip" ? colors.white : GROUND[pair.bottom].ground;
  if (!ready) return <View style={[styles.screen, { backgroundColor: ground }]} />;

  return (
    <View style={[styles.screen, { backgroundColor: ground }]}>
      <Arrive key={page} fill x={way * 40} still={way === 0}>
        {page === "change" && (
          <ChangePage
            pair={pair}
            side={side}
            text={text}
            amounts={amounts}
            onSide={typeIn}
            onKey={key}
            onSwap={swap}
            onPick={setPicking}
            onOpen={go}
          />
        )}
        {page === "table" && (
          <TablePage
            left={pair.top}
            right={pair.bottom}
            onSwap={swap}
            onRow={(amount) => {
              setSide("top");
              setText(plain(amount));
              setFresh(true);
              go("change");
            }}
            onOpen={go}
          />
        )}
        {page === "trip" && (
          <TripPage
            leg={leg}
            other={other}
            spends={spends.filter((one) => one.leg === leg)}
            amount={plain(amounts[legSide])}
            adding={adding}
            onAdding={setAdding}
            onLeg={pickLeg}
            onAdd={(what, paid) =>
              setSpends((now) => [{ id: now.length + 1, leg, what, day: "Today", paid }, ...now])
            }
            onUndo={() => setSpends((now) => now.slice(1))}
            onOpen={go}
          />
        )}
      </Arrive>
      {picking && (
        <Picker
          now={pair[picking]}
          other={pair[picking === "top" ? "bottom" : "top"]}
          onPick={pick}
          onClose={() => setPicking(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, overflow: "hidden" } });
