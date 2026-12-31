import { BricolageGrotesque_500Medium } from "@expo-google-fonts/bricolage-grotesque/500Medium";
import { BricolageGrotesque_700Bold } from "@expo-google-fonts/bricolage-grotesque/700Bold";
import { BricolageGrotesque_800ExtraBold } from "@expo-google-fonts/bricolage-grotesque/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { type Draft, PEOPLE, type PersonId, PLANS, type Plan, SAMPLE_DRAFT, WEEK } from "./data";
import { Day } from "./day";
import { NewPlan } from "./new-plan";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Week } from "./week";

export type Page = "week" | "day" | "new";

/** The week of a family of four: who is where, and who takes whom. */
export default function FamilyCalendar({ start = "week" }: { start?: Page }) {
  const [ready] = useFonts({
    BricolageGrotesque_500Medium,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
  });
  const { page, way, go, back, finish } = usePages<Page>("week", start);
  const [plans, setPlans] = useState(PLANS);
  const [person, setPerson] = useState<PersonId>();
  const [day, setDay] = useState(WEEK.today);
  const [draft, setDraft] = useState(SAMPLE_DRAFT);

  if (!ready) return <View style={styles.screen} />;

  /** A new plan begins empty, on the day and for the person you were looking at. */
  const begin = (on: number) => {
    const who = person ?? PEOPLE[0]?.id;
    setDraft({ title: "", who: who ? [who] : [], day: on, from: 15, to: 16, repeat: "Once" });
    go("new");
  };
  const save = ({ repeat, ...plan }: Draft) => {
    const days = WEEK.days.map((one) => one.day);
    const on = repeat === "Every weekday" ? days.slice(0, 5) : [plan.day];
    const added: Plan[] = on.map((at) => ({ ...plan, day: at, id: `${Date.now()}-${at}` }));
    setPlans([...plans, ...added].sort((a, b) => a.from - b.from));
    setDay(plan.day);
    finish("day");
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "week" && (
          <Week
            plans={plans}
            person={person}
            onPerson={setPerson}
            onDay={(next) => {
              setDay(next);
              go("day");
            }}
            onNew={() => begin(WEEK.today)}
          />
        )}
        {page === "day" && (
          <Day
            day={day}
            plans={plans}
            onDay={setDay}
            onRemove={(id) => setPlans(plans.filter((plan) => plan.id !== id))}
            onNew={() => begin(day)}
            onBack={() => go("week")}
          />
        )}
        {page === "new" && <NewPlan first={draft} onSave={save} onBack={back} />}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
