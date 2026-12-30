import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { LinearTransition, ReduceMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  CARRIAGE,
  clock,
  day,
  lasting,
  money,
  station,
  stopsWord,
  type Train,
  type Trip,
} from "./data";
import { Back, Main, Rail, TrainDrawing } from "./parts";
import { colors, fonts, tight } from "./theme";

const SORTS = [
  { id: "leaves", name: "Earliest" },
  { id: "minutes", name: "Fastest" },
  { id: "cents", name: "Cheapest" },
] as const;

type Props = {
  trip: Trip;
  trains: Train[];
  onPick: (id: string) => void;
  onBuy: () => void;
  onBack: () => void;
};

export function Trains({ trip, trains, onPick, onBuy, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [sort, setSort] = useState<(typeof SORTS)[number]["id"]>("leaves");
  const sorted = [...trains].sort((a, b) => a[sort] - b[sort]);
  const picked = trains.find((one) => one.id === trip.train) ?? trains[0];
  // The slowest train of the day takes the whole width; the others are shorter by their time.
  const longest = Math.max(...trains.map((one) => one.minutes / CARRIAGE));
  const car = Math.min((width - 48) / longest, 56);

  return (
    <View style={styles.page}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: 12 }}
      >
        <View style={styles.head}>
          <Back color={colors.ink} onPress={onBack} />
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
            {station(trip.from)?.name} to {station(trip.to)?.name}
          </Text>
          <Text style={styles.date}>{day(trip.day)?.long}</Text>
          <View role="radiogroup" aria-label="Sort by" style={styles.sorts}>
            {SORTS.map((one) => (
              <Pressable
                key={one.id}
                role="radio"
                aria-checked={sort === one.id}
                onPress={() => setSort(one.id)}
                style={[styles.sort, sort === one.id && styles.sortOn]}
              >
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[styles.sortWord, sort === one.id && { color: colors.ink }]}
                >
                  {one.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View role="radiogroup" aria-label="Trains">
          {sorted.map((train) => (
            <Animated.View
              key={train.id}
              layout={LinearTransition.duration(300).reduceMotion(ReduceMotion.System)}
            >
              <Row
                train={train}
                car={car}
                on={train.id === picked?.id}
                onPress={() => onPick(train.id)}
              />
            </Animated.View>
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <Main
          label={`Buy ${trip.people === 1 ? "1 ticket" : `${trip.people} tickets`}, ${money((picked?.cents ?? 0) * trip.people)}`}
          onPress={onBuy}
        />
      </View>
    </View>
  );
}

type RowProps = { train: Train; car: number; on: boolean; onPress: () => void };

function Row({ train, car, on, onPress }: RowProps) {
  const { leaves, arrives, minutes, stops, cents } = train;
  return (
    <Pressable
      role="radio"
      aria-checked={on}
      aria-label={`${clock(leaves)} to ${clock(arrives)}, ${lasting(minutes)}, ${stopsWord(stops)}, ${money(cents)}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, on && styles.rowOn, pressed && { opacity: 0.8 }]}
    >
      <View style={styles.line}>
        <Text maxFontSizeMultiplier={1.3} style={styles.time}>
          {clock(leaves)}
          <Text style={styles.until}> to {clock(arrives)}</Text>
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.price}>
          {money(cents)}
        </Text>
      </View>
      <View style={styles.track}>
        <TrainDrawing
          cars={minutes / CARRIAGE}
          car={car}
          body={on ? colors.red : colors.cobalt}
          glass={on ? colors.creamDeep : colors.cream}
        />
        <Rail color={colors.ink} />
      </View>
      <Text style={styles.facts}>
        {lasting(minutes)}, {stopsWord(stops)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  head: { paddingHorizontal: 24 },
  title: {
    ...tight,
    marginTop: 6,
    fontFamily: fonts.bold,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  date: { ...tight, marginTop: 6, fontFamily: fonts.body, fontSize: 17, color: colors.muted },
  sorts: { flexDirection: "row", gap: 22, marginTop: 10 },
  sort: {
    minHeight: 46,
    justifyContent: "center",
    borderBottomWidth: 3,
    borderColor: "transparent",
  },
  sortOn: { borderColor: colors.red },
  sortWord: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.muted },
  row: {
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  rowOn: { backgroundColor: colors.creamDeep },
  line: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
  time: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 24,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  until: { fontFamily: fonts.body, fontSize: 18 },
  price: { ...tight, fontFamily: fonts.bold, fontSize: 20, color: colors.ink },
  track: { marginTop: 12 },
  facts: { ...tight, marginTop: 9, fontFamily: fonts.body, fontSize: 16, color: colors.muted },
  foot: {
    paddingHorizontal: 24,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
});
