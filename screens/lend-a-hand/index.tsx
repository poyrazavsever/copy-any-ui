import { Figtree_500Medium } from "@expo-google-fonts/figtree/500Medium";
import { Figtree_700Bold } from "@expo-google-fonts/figtree/700Bold";
import { Fredoka_500Medium } from "@expo-google-fonts/fredoka/500Medium";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Ask } from "./ask";
import { DRAFT, EMPTY, HOME, KINDS, NEEDS, type Need, PROMISED } from "./data";
import { Mine } from "./mine";
import { PageTurn, usePages } from "./pages";
import { Street } from "./street";
import { colors } from "./theme";

export type Page = "street" | "ask" | "mine";

/** Help in one street: a lit window needs a hand, your own can be lit in three taps. */
export default function LendAHand({ start = "street" }: { start?: Page }) {
  const [ready] = useFonts({ Figtree_500Medium, Figtree_700Bold, Fredoka_500Medium });
  const { page, way, go, back } = usePages<Page>("street", start);
  const [needs, setNeeds] = useState(NEEDS);
  const [house, setHouse] = useState(NEEDS[0]?.house ?? HOME);
  const [promised, setPromised] = useState(PROMISED);
  const [done, setDone] = useState<number[]>([]);
  // From the street you start with nothing picked; on its own the page shows a filled one.
  const [draft, setDraft] = useState(start === "ask" ? DRAFT : EMPTY);
  const [fresh, setFresh] = useState(false);
  if (!ready) return <View style={styles.screen} />;

  const flip = (list: number[], one: number) =>
    list.includes(one) ? list.filter((other) => other !== one) : [...list, one];

  const post = () => {
    const kind = KINDS.find((one) => one.id === draft.kind);
    if (!kind || !draft.until || !draft.long) return;
    const mine: Need = {
      house: HOME,
      kind: kind.id,
      says: `You asked for help with ${kind.hand}`,
      deed: draft.note.trim(),
      until: draft.until,
      long: draft.long,
    };
    setNeeds([...needs.filter((need) => need.house !== HOME), mine]);
    setHouse(HOME);
    setDraft(EMPTY);
    setFresh(true);
    go("street");
  };

  const leave = (to: Page) => {
    setFresh(false);
    go(to);
  };

  const takeDown = () => {
    setNeeds(needs.filter((need) => need.house !== HOME));
    setHouse(NEEDS[0]?.house ?? HOME);
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "street" && (
          <Street
            needs={needs}
            house={house}
            promised={promised}
            done={done}
            fresh={fresh}
            onHouse={setHouse}
            onPromise={() => setPromised(flip(promised, house))}
            onTakeDown={takeDown}
            onAsk={() => leave("ask")}
            onMine={() => leave("mine")}
          />
        )}
        {page === "ask" && <Ask draft={draft} onDraft={setDraft} onPost={post} onBack={back} />}
        {page === "mine" && (
          <Mine
            needs={needs.filter((need) => promised.includes(need.house))}
            done={done}
            onDone={(one) => setDone(flip(done, one))}
            onBack={back}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.sky },
});
