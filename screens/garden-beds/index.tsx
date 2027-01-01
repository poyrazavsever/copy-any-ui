import { Nunito_600SemiBold } from "@expo-google-fonts/nunito/600SemiBold";
import { Nunito_800ExtraBold } from "@expo-google-fonts/nunito/800ExtraBold";
import { Nunito_900Black } from "@expo-google-fonts/nunito/900Black";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { BedsPage } from "./beds";
import { BEDS, type Row } from "./data";
import { MonthPage } from "./month";
import { PageTurn, usePages } from "./pages";
import { RowPage } from "./row";
import { colors } from "./theme";

export type Page = "beds" | "month" | "row";

/** Three vegetable beds from above. Put in rows at their true distance, and follow each one to the harvest. */
export default function GardenBeds({ start = "beds" }: { start?: Page }) {
  const [ready] = useFonts({ Nunito_600SemiBold, Nunito_800ExtraBold, Nunito_900Black });
  const { page, way, go, back } = usePages<Page>(["beds", "month", "row"], start);
  const [beds, setBeds] = useState(BEDS);
  const [bed, setBed] = useState(0);
  const [open, setOpen] = useState(3);
  /** Numbers go up and are never used twice, also after a row was taken out. */
  const [next, setNext] = useState(100);
  const row = beds.flat().find((one) => one.id === open);
  if (!ready) return <View style={styles.screen} />;

  const change = (edit: (rows: Row[]) => Row[]) => setBeds(beds.map(edit));

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "beds" && (
          <BedsPage
            beds={beds}
            bed={bed}
            onBed={setBed}
            onAdd={(veg) => {
              const made: Row = { id: next, veg, age: 0, dry: 0, grams: 0, note: "" };
              setBeds(beds.map((rows, index) => (index === bed ? [...rows, made] : rows)));
              setNext(next + 1);
              return next;
            }}
            onRow={(id) => {
              setOpen(id);
              go("row");
            }}
            onMonth={() => go("month")}
          />
        )}
        {page === "month" && <MonthPage onBack={back} />}
        {page === "row" && row && (
          <RowPage
            row={row}
            onChange={(part) =>
              change((rows) => rows.map((one) => (one.id === row.id ? { ...one, ...part } : one)))
            }
            onRemove={() => {
              change((rows) => rows.filter((one) => one.id !== row.id));
              back();
            }}
            onBack={back}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
});
