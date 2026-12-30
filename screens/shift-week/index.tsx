import { RedHatDisplay_500Medium } from "@expo-google-fonts/red-hat-display/500Medium";
import { RedHatDisplay_700Bold } from "@expo-google-fonts/red-hat-display/700Bold";
import { RedHatDisplay_800ExtraBold } from "@expo-google-fonts/red-hat-display/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { DAYS, type DayId, MINE, OFFER, type PersonId, TEAM } from "./data";
import { PageTurn, usePages } from "./pages";
import { Sent } from "./sent";
import { Swap } from "./swap";
import { colors } from "./theme";
import { Week } from "./week";

export type Page = "week" | "swap";
/** Whom you asked to take a shift. */
export type Asked = Partial<Record<DayId, PersonId>>;

/** A week of cafe shifts, and a page to hand one of them to a colleague. */
export default function ShiftWeek({ start = "week" }: { start?: Page }) {
  const [ready] = useFonts({
    RedHatDisplay_500Medium,
    RedHatDisplay_700Bold,
    RedHatDisplay_800ExtraBold,
  });
  const { page, way, go } = usePages<Page>("week", start);
  const [asked, setAsked] = useState<Asked>({});
  const [dayId, setDayId] = useState<DayId>(OFFER.day);
  const [picked, setPicked] = useState<PersonId | undefined>(OFFER.to);

  if (!ready) return <View style={styles.screen} />;

  const day = DAYS.find((other) => other.id === dayId);
  const shift = MINE[dayId];
  const askedOne = TEAM.find((person) => person.id === asked[dayId]);

  const offer = (id: DayId) => {
    const person = TEAM.find((other) => other.id === picked);
    // Whoever was picked for another day may be at work on this one.
    if (person?.plan[id]) setPicked(undefined);
    setDayId(id);
    go("swap");
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "week" && <Week asked={asked} onOffer={offer} />}
        {page === "swap" &&
          day &&
          shift &&
          (askedOne ? (
            <Sent
              day={day}
              shift={shift}
              person={askedOne}
              onUndo={() => setAsked({ ...asked, [dayId]: undefined })}
              onBack={() => go("week")}
            />
          ) : (
            <Swap
              day={day}
              shift={shift}
              picked={picked}
              onPick={setPicked}
              onAsk={(id) => setAsked({ ...asked, [dayId]: id })}
              onBack={() => go("week")}
            />
          ))}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.black },
});
