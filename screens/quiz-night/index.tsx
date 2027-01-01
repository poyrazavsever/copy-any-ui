import { BricolageGrotesque_500Medium } from "@expo-google-fonts/bricolage-grotesque/500Medium";
import { BricolageGrotesque_700Bold } from "@expo-google-fonts/bricolage-grotesque/700Bold";
import { BricolageGrotesque_800ExtraBold } from "@expo-google-fonts/bricolage-grotesque/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { QUESTIONS, roundsFor, SAMPLE, TEAMS } from "./data";
import { Hand } from "./hand";
import { PageTurn, usePages } from "./pages";
import { Ask } from "./question";
import { Score } from "./score";
import { Teams } from "./teams";
import { colors } from "./theme";

export type Page = "teams" | "question" | "score";

/** Quiz night for one phone: teams take turns, and everyone gets the same number of questions. */
export default function QuizNight({ start = "teams" }: { start?: Page }) {
  const [ready] = useFonts({
    BricolageGrotesque_500Medium,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
  });
  const { page, way, go, back } = usePages<Page>("teams", start);
  const sample = start === "question" || start === "score" ? SAMPLE[start] : null;
  const [teams, setTeams] = useState(() =>
    TEAMS.map((team, index) => ({ ...team, points: sample?.points[index] ?? 0 })),
  );
  const [turn, setTurn] = useState(sample?.turn ?? 0);
  /** The first question of this game. A second game goes on where the last one stopped. */
  const [first, setFirst] = useState(0);
  /** The phone is on its way to the next team. */
  const [passing, setPassing] = useState(false);

  const count = teams.length;
  const team = teams[turn % count];
  const next = teams[(turn + 1) % count];
  const question = QUESTIONS[(first + turn) % QUESTIONS.length];
  const roundEnds = turn % count === count - 1;
  const rounds = roundsFor(count);
  const round = Math.floor(turn / count) + 1;
  if (!ready || !team || !next || !question) return <View style={styles.screen} />;

  const play = (from: number) => {
    setTeams(teams.map((one) => ({ ...one, points: 0 })));
    setFirst(from % QUESTIONS.length);
    setTurn(0);
    setPassing(true);
    go("question");
  };
  const pass = () => {
    setTurn(turn + 1);
    setPassing(true);
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "teams" && <Teams teams={teams} onChange={setTeams} onStart={() => play(0)} />}
        {page === "question" &&
          (passing ? (
            <Hand team={team} round={round} onReady={() => setPassing(false)} onClose={back} />
          ) : (
            <Ask
              key={turn}
              question={question}
              team={team}
              then={roundEnds ? "See the score" : `Pass to ${next.name}`}
              onPoint={() =>
                setTeams(
                  teams.map((one) => (one === team ? { ...one, points: one.points + 1 } : one)),
                )
              }
              onNext={() => (roundEnds ? go("score") : pass())}
              onClose={back}
            />
          ))}
        {page === "score" && (
          <Score
            teams={teams}
            round={round}
            rounds={rounds}
            onNext={() => {
              pass();
              go("question");
            }}
            onAgain={() => play(first + turn + 1)}
            onTeams={() => go("teams")}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.orange },
});
