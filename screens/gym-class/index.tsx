import { HankenGrotesk_400Regular } from "@expo-google-fonts/hanken-grotesk/400Regular";
import { HankenGrotesk_600SemiBold } from "@expo-google-fonts/hanken-grotesk/600SemiBold";
import { Syne_800ExtraBold } from "@expo-google-fonts/syne/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { MINE, OPEN, SESSIONS } from "./data";
import { Lesson } from "./lesson";
import { PageTurn, usePages } from "./pages";
import { Spot } from "./spot";
import { colors } from "./theme";
import { Week } from "./week";

export type Page = "week" | "lesson" | "spot";

/** Find a class, see what happens in it, and choose where you stand on the floor. */
export default function GymClass({ start = "week" }: { start?: Page }) {
  const [ready] = useFonts({
    Syne_800ExtraBold,
    HankenGrotesk_400Regular,
    HankenGrotesk_600SemiBold,
  });
  const { page, way, go, back } = usePages<Page>("week", start);
  const [day, setDay] = useState(0);
  const [mine, setMine] = useState(MINE);
  const [openId, setOpenId] = useState(OPEN.id);
  const [place, setPlace] = useState<number | null>(OPEN.place);
  const session = SESSIONS.find((one) => one.id === openId);
  if (!ready || !session) return <View style={styles.screen} />;

  const open = (id: string) => {
    setOpenId(id);
    setPlace(mine[id] || null);
    go("lesson");
  };
  const leave = () => {
    const { [openId]: _gone, ...rest } = mine;
    setMine(rest);
    setPlace(null);
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "week" && <Week day={day} mine={mine} onDay={setDay} onOpen={open} />}
        {page === "lesson" && (
          <Lesson session={session} mine={mine} onPlace={() => go("spot")} onBack={back} />
        )}
        {page === "spot" && (
          <Spot
            session={session}
            mine={mine}
            place={place}
            onPlace={setPlace}
            onBook={(at) => setMine({ ...mine, [openId]: at })}
            onLeave={leave}
            onBack={back}
            onWeek={() => {
              setDay(session.day);
              go("week");
            }}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.night },
});
