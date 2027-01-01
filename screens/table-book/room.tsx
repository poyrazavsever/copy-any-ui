import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { fits, ROOM, TABLES, type Table } from "./data";
import { colors, fonts, tight } from "./theme";

type Seat = { x: number; y: number; turned: boolean };
/** How far a chair stands from the table: pulled up, or pushed away. */
const NEAR = 3;
const AWAY = 11;
const CHAIR = { long: 26, deep: 9 };

/** Which side each chair stands on, in the order they fill up. */
function seatsOf(table: Table): Seat[] {
  if (table.seats === 2)
    return [
      { x: -1, y: 0, turned: true },
      { x: 1, y: 0, turned: true },
    ];
  if (table.seats === 4)
    return [
      { x: -1, y: 0, turned: true },
      { x: 1, y: 0, turned: true },
      { x: 0, y: -1, turned: false },
      { x: 0, y: 1, turned: false },
    ];
  return [0, -1, 1].flatMap((place) => [
    { x: place * 0.62, y: -1, turned: false },
    { x: place * 0.62, y: 1, turned: false },
  ]);
}

type Props = { scale: number; people: number; picked: number; onPick: (id: number) => void };

/** The room from above. The chairs of your table pull up as your party grows. */
export function Room({ scale, people, picked, onPick }: Props) {
  return (
    <View
      role="radiogroup"
      aria-label="Tables"
      style={{ width: ROOM.width * scale, height: ROOM.height * scale }}
    >
      <View style={styles.room}>
        <View style={styles.window}>
          {["a", "b", "c", "d"].map((pane) => (
            <View key={pane} style={styles.pane} />
          ))}
        </View>
        <View style={styles.wall} />
      </View>
      {TABLES.map((table) => (
        <OneTable
          key={table.id}
          table={table}
          scale={scale}
          people={people}
          on={table.id === picked}
          onPress={() => onPick(table.id)}
        />
      ))}
    </View>
  );
}

type TableProps = {
  table: Table;
  scale: number;
  people: number;
  on: boolean;
  onPress: () => void;
};

function OneTable({ table, scale, people, on, onPress }: TableProps) {
  const free = fits(table, people);
  const around = CHAIR.deep + AWAY;
  const width = (table.width + around * 2) * scale;
  const height = (table.height + around * 2) * scale;
  const words = table.taken
    ? "taken"
    : free
      ? `${table.seats} seats, ${table.where}`
      : "does not fit you";

  return (
    <Pressable
      role="radio"
      aria-checked={on}
      aria-disabled={!free}
      disabled={!free}
      aria-label={`Table ${table.id}, ${words}`}
      onPress={onPress}
      style={[
        styles.touch,
        {
          left: table.x * scale - width / 2,
          top: table.y * scale - height / 2,
          width,
          height,
        },
      ]}
    >
      {seatsOf(table).map((seat, index) => (
        <Chair
          key={`${seat.x} ${seat.y}`}
          seat={seat}
          table={table}
          scale={scale}
          used={on && index < people}
          free={free}
        />
      ))}
      <View
        style={[
          styles.table,
          {
            width: table.width * scale,
            height: table.height * scale,
            borderRadius: table.round ? 99 : 8,
          },
          free && { backgroundColor: colors.cream },
          on && { backgroundColor: colors.amber },
        ]}
      >
        <Text
          allowFontScaling={false}
          style={[styles.number, { color: free ? colors.night : colors.dim }]}
        >
          {table.id}
        </Text>
      </View>
    </Pressable>
  );
}

type ChairProps = { seat: Seat; table: Table; scale: number; used: boolean; free: boolean };

function Chair({ seat, table, scale, used, free }: ChairProps) {
  const still = useReducedMotion();
  const near = useSharedValue(used ? 1 : 0);

  useEffect(() => {
    near.set(still ? Number(used) : withSpring(Number(used), { stiffness: 220, damping: 20 }));
  }, [used, still, near]);

  const wide = (seat.turned ? CHAIR.deep : CHAIR.long) * scale;
  const high = (seat.turned ? CHAIR.long : CHAIR.deep) * scale;
  const place = useAnimatedStyle(() => {
    const gap = AWAY + (NEAR - AWAY) * near.get() + CHAIR.deep / 2;
    const x = seat.turned ? seat.x * (table.width / 2 + gap) : seat.x * (table.width / 2);
    const y = seat.turned ? 0 : seat.y * (table.height / 2 + gap);
    return { transform: [{ translateX: x * scale }, { translateY: y * scale }] };
  });

  return (
    <Animated.View
      style={[
        styles.chair,
        { width: wide, height: high },
        free && { backgroundColor: colors.dim },
        used && { backgroundColor: colors.amber },
        place,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  room: {
    ...StyleSheet.absoluteFill,
    justifyContent: "space-between",
    backgroundColor: colors.room,
    borderRadius: 12,
    overflow: "hidden",
  },
  window: { flexDirection: "row", gap: 6, paddingHorizontal: 20 },
  pane: { flex: 1, height: 7, backgroundColor: colors.cream },
  wall: { height: 7, backgroundColor: colors.line },
  touch: { position: "absolute", alignItems: "center", justifyContent: "center" },
  table: { alignItems: "center", justifyContent: "center", backgroundColor: colors.raised },
  number: { ...tight, fontFamily: fonts.strong, fontSize: 17 },
  chair: { position: "absolute", backgroundColor: colors.raised, borderRadius: 4 },
});
