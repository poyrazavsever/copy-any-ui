import { HankenGrotesk_500Medium } from "@expo-google-fonts/hanken-grotesk/500Medium";
import { HankenGrotesk_600SemiBold } from "@expo-google-fonts/hanken-grotesk/600SemiBold";
import { useFonts } from "expo-font";
import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Board } from "./board";
import { CloseUp } from "./close-up";
import { AREAS, find, PARTS, type Part, PICKED } from "./data";
import { Order } from "./order";
import { type From, PageView, useAndroidBack } from "./pages";
import { colors } from "./theme";

export type Page = "board" | "sample" | "order";

export default function MaterialBoard({ start = "board" }: { start?: Page }) {
  const [ready] = useFonts({ HankenGrotesk_500Medium, HankenGrotesk_600SemiBold });
  const [view, setView] = useState<{ page: Page; from: From }>({ page: start || "board", from: 0 });
  const [picked, setPicked] = useState(PICKED);
  const [areas, setAreas] = useState(AREAS);
  const [seen, setSeen] = useState(PICKED.wall);
  const [ordered, setOrdered] = useState(false);
  const { page, from } = view;
  const material = find(seen);
  const total = PARTS.reduce((sum, part) => sum + find(picked[part]).price * areas[part], 0);

  const back = useCallback(() => setView({ page: "board", from: -1 }), []);
  useAndroidBack(back, page !== "board");

  const pick = (part: Part, id: string) => {
    setPicked((now) => ({ ...now, [part]: id }));
    setOrdered(false);
  };

  if (!ready) return <View style={styles.screen} />;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageView shown={page === "board"} from={from} keep>
        <Board
          picked={picked}
          total={total}
          onPick={pick}
          onOpen={(id) => {
            setSeen(id);
            setView({ page: "sample", from: 1 });
          }}
          onList={() => setView({ page: "order", from: 1 })}
        />
      </PageView>
      <PageView shown={page === "sample"} from={from}>
        <CloseUp
          material={material}
          used={picked[material.part] === material.id}
          onSee={setSeen}
          onUse={() => {
            pick(material.part, material.id);
            back();
          }}
          onBack={back}
        />
      </PageView>
      <PageView shown={page === "order"} from={from}>
        <Order
          picked={picked}
          areas={areas}
          total={total}
          ordered={ordered}
          onArea={(part, area) => {
            setAreas((now) => ({ ...now, [part]: area }));
            setOrdered(false);
          }}
          onOrdered={setOrdered}
          onBack={back}
        />
      </PageView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.table },
});
