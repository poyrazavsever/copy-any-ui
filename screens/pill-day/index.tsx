import { Nunito_600SemiBold } from "@expo-google-fonts/nunito/600SemiBold";
import { Nunito_800ExtraBold } from "@expo-google-fonts/nunito/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Add } from "./add";
import { type Draft, EMPTY, MEDICINES, SAMPLE, SHAPES, TAKEN } from "./data";
import { MedicinePage } from "./medicine";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Today } from "./today";

export type Page = "today" | "add" | "medicine";

/** Medicine reminder: tick what you took, add a medicine, see how long the pack lasts. */
export default function PillDay({ start = "today" }: { start?: Page }) {
  const [ready] = useFonts({ Nunito_600SemiBold, Nunito_800ExtraBold });
  const { page, way, go } = usePages<Page>("today", start);
  const [medicines, setMedicines] = useState(MEDICINES);
  const [taken, setTaken] = useState(TAKEN);
  const [open, setOpen] = useState(MEDICINES[0]?.id);

  if (!ready) return <View style={styles.screen} />;

  const change = (id: string, left: (now: number) => number) =>
    setMedicines(medicines.map((one) => (one.id === id ? { ...one, left: left(one.left) } : one)));

  const tick = (id: string, dose: string) => {
    const undo = taken.includes(dose);
    setTaken(undo ? taken.filter((one) => one !== dose) : [...taken, dose]);
    change(id, (left) => Math.max(0, left + (undo ? 1 : -1)));
  };

  const add = (draft: Draft) => {
    const amount = SHAPES.find((shape) => shape.id === draft.shape)?.amount ?? "";
    const pack = draft.shape === "drops" ? 60 : 28;
    setMedicines([
      ...medicines,
      { ...draft, id: `m${medicines.length}`, amount, pack, left: pack, week: [] },
    ]);
    go("today");
  };

  const medicine = medicines.find((one) => one.id === open);

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "today" && (
          <Today
            medicines={medicines}
            taken={taken}
            onTick={tick}
            onAdd={() => go("add")}
            onOpen={(id) => {
              setOpen(id);
              go("medicine");
            }}
          />
        )}
        {page === "add" && (
          <Add first={start === "add" ? SAMPLE : EMPTY} onAdd={add} onBack={() => go("today")} />
        )}
        {page === "medicine" && medicine && (
          <MedicinePage
            medicine={medicine}
            taken={taken}
            onRefill={() => change(medicine.id, () => medicine.pack)}
            onBack={() => go("today")}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.sky },
});
