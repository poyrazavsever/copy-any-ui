import { HankenGrotesk_500Medium } from "@expo-google-fonts/hanken-grotesk/500Medium";
import { HankenGrotesk_700Bold } from "@expo-google-fonts/hanken-grotesk/700Bold";
import { HankenGrotesk_800ExtraBold } from "@expo-google-fonts/hanken-grotesk/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { type SubjectId, TODAY, WORK } from "./data";
import { Homework } from "./homework";
import { PageTurn, usePages } from "./pages";
import { Tabs } from "./tabs";
import { colors } from "./theme";
import { Today } from "./today";
import { Week } from "./week";

export type Page = "today" | "week" | "homework";

/** School timetable: the day drawn to length, the week by subject, and what is due when. */
export default function ClassTimes({ start = "today" }: { start?: Page }) {
  const [ready] = useFonts({
    HankenGrotesk_500Medium,
    HankenGrotesk_700Bold,
    HankenGrotesk_800ExtraBold,
  });
  const { page, way, go } = usePages<Page>("today", start);
  const [day, setDay] = useState(TODAY);
  const [subject, setSubject] = useState<SubjectId>("chemistry");
  const [work, setWork] = useState(WORK);
  if (!ready) return <View style={styles.screen} />;

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "today" && <Today key={day} day={day} />}
        {page === "week" && (
          <Week
            subject={subject}
            onSubject={setSubject}
            onDay={(next) => {
              setDay(next);
              go("today");
            }}
          />
        )}
        {page === "homework" && <Homework work={work} onChange={setWork} />}
      </PageTurn>
      <Tabs
        page={page}
        left={work.filter((one) => !one.done).length}
        onOpen={(next) => {
          // The tab always means the real today, also after looking at another day.
          if (next === "today") setDay(TODAY);
          go(next);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.chalk },
});
