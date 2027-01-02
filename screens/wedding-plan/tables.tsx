import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clash, GUESTS, type Seats, sit, stand, TABLES, type TableId, waiting } from "./data";
import { measure, trayspot } from "./geometry";
import { Person } from "./person";
import { RoundTable, TableTabs } from "./round-table";
import { colors, fonts, tight } from "./theme";

const COUNT = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];

type Props = {
  seats: Seats;
  table: TableId;
  onSeats: (seats: Seats) => void;
  onTable: (table: TableId) => void;
};

/** One round table from above. Drag a name to a chair, or tap the name and then the chair. */
export function Tables({ seats, table, onSeats, onTable }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [tall, setTall] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [full, setFull] = useState<string | null>(null);
  const [turned, setTurned] = useState(false);
  const over = useSharedValue(-1);

  const at = measure(width, tall);
  const chairs = seats[table];
  const rest = waiting(seats);
  const problem = clash(chairs);
  const size = Math.min(width * 0.078, height * 0.05, 34);

  const change = (next: Seats) => {
    if (Platform.OS !== "web") Haptics.selectionAsync();
    setFull(null);
    setPicked(null);
    onSeats(next);
  };
  const open = (next: TableId) => {
    setFull(null);
    setTurned(true);
    onTable(next);
  };
  const tapChair = (chair: number) => {
    if (picked) change(sit(seats, picked, table, chair));
  };
  const tapName = (name: string) => {
    setFull(null);
    const chair = chairs.indexOf(name);
    if (picked && picked !== name && chair >= 0) tapChair(chair);
    else setPicked(picked === name ? null : name);
  };
  const drop = (name: string, target: number) => {
    setFull(null);
    if (target >= 0 && target < 8) {
      if (chairs[target] !== name) change(sit(seats, name, table, target));
    } else if (target === 20) {
      if (!rest.includes(name)) change(stand(seats, name));
    } else if (target >= 10) {
      const goal = TABLES[target - 10];
      if (!goal || goal.id === table) return;
      const free = seats[goal.id].indexOf(null);
      if (free < 0) return setFull(goal.name);
      change(sit(seats, name, goal.id, free));
      open(goal.id);
    }
  };

  let says = `${COUNT[rest.length] ?? rest.length} guests are still without a chair.`;
  if (rest.length === 0) says = "Everyone has a chair.";
  if (rest.length === 1) says = `Only ${rest[0]} still needs a chair.`;
  if (problem) says = problem.says;
  if (full) says = `All eight chairs at ${full} are taken.`;
  if (picked) says = `Now tap a chair for ${picked}.`;

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + (height < 620 ? 6 : 14) }}
    >
      <Text
        role="heading"
        aria-live="polite"
        maxFontSizeMultiplier={1.15}
        style={[styles.says, { fontSize: size, lineHeight: size * 1.14, minHeight: size * 2.28 }]}
      >
        {says}
      </Text>
      <View style={styles.board} onLayout={(event) => setTall(event.nativeEvent.layout.height)}>
        {tall > 0 && (
          <>
            <TableTabs at={at} seats={seats} open={table} over={over} onOpen={open} />
            <RoundTable
              at={at}
              table={table}
              chairs={chairs}
              turned={turned}
              over={over}
              onChair={tapChair}
            />
            <Text maxFontSizeMultiplier={1.2} style={[styles.rest, { top: at.tray }]}>
              {rest.length ? "Without a chair" : "Drop a name here to free a chair"}
            </Text>
            {GUESTS.map((name) => {
              const chair = chairs.indexOf(name);
              const wait = rest.indexOf(name);
              const spot = chair < 0 ? trayspot(at, wait, rest.length) : at.chairs[chair];
              if (!spot || (chair < 0 && wait < 0)) return null;
              return (
                <Person
                  key={name}
                  name={name}
                  place={chair < 0 ? "without a chair" : `chair ${chair + 1}`}
                  at={at}
                  spot={spot}
                  picked={picked === name}
                  clashes={problem?.pair.includes(name) ?? false}
                  delay={turned ? chair * 25 : null}
                  over={over}
                  onTap={() => tapName(name)}
                  onDrop={(target) => drop(name, target)}
                />
              );
            })}
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  says: { ...tight, paddingHorizontal: 24, fontFamily: fonts.serif, color: colors.ink },
  board: { flex: 1, minHeight: 390, marginTop: 8 },
  rest: {
    ...tight,
    position: "absolute",
    left: 24,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    color: colors.muted,
  },
});
