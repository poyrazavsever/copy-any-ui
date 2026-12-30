import { Lexend_400Regular } from "@expo-google-fonts/lexend/400Regular";
import { Lexend_500Medium } from "@expo-google-fonts/lexend/500Medium";
import { Lexend_700Bold } from "@expo-google-fonts/lexend/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { POINTS_PER_WORD, WORDS, YOU } from "./data";
import { Friends } from "./friends";
import { Lesson } from "./lesson";
import { PageTurn, usePages } from "./pages";
import { TabBar } from "./parts";
import { Streak } from "./streak";
import { colors } from "./theme";

export type Page = "lesson" | "streak" | "friends";

/** Five words a day, the days you kept at it, and a slow race against friends. */
export default function WordStreak({ start = "lesson" }: { start?: Page }) {
  const [ready] = useFonts({ Lexend_400Regular, Lexend_500Medium, Lexend_700Bold });
  const { page, way, go } = usePages<Page>("lesson", start);
  const [at, setAt] = useState(YOU.at);
  const [answer, setAnswer] = useState<string | null>(null);
  const [points, setPoints] = useState(YOU.points);

  if (!ready) return <View style={styles.screen} />;

  const done = at >= WORDS.length;
  const choose = (choice: string) => {
    if (answer !== null) return;
    setAnswer(choice);
    if (choice === WORDS[at]?.right) setPoints(points + POINTS_PER_WORD);
  };
  const next = () => {
    setAnswer(null);
    setAt(at + 1);
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "lesson" && (
          <Lesson
            at={at}
            answer={answer}
            onAnswer={choose}
            onNext={next}
            onStreak={() => go("streak")}
          />
        )}
        {page === "streak" && <Streak done={done} onLesson={() => go("lesson")} />}
        {page === "friends" && <Friends points={points} />}
      </PageTurn>
      <TabBar page={page} onOpen={go} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.paper },
});
