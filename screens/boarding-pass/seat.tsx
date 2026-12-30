import * as Haptics from "expo-haptics";
import { memo, useEffect, useRef } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { extraFor, LETTERS, placeOf, ROOMY, ROWS, TAKEN } from "./data";
import { Main, TopBar } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  seat: string;
  euros: number;
  onPick: (seat: string) => void;
  onNext: () => void;
  onBack: () => void;
};

export function Seat({ seat, euros, onPick, onNext, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const aisle = width < 350 ? 26 : 38;
  // Never smaller than a fingertip: six seats and the aisle use the whole body of the plane.
  const size = Math.min((width - 24 - aisle) / 6, 54);
  const extra = extraFor(seat);
  const nose = Math.min(height * 0.13, 116);
  // A seat further back is already in view when you come back to change it.
  const list = useRef<ScrollViewInstance>(null);
  const first = useRef(Math.max(0, Number.parseInt(seat, 10) - 5) * size);
  useEffect(() => {
    if (first.current > 0) list.current?.scrollTo({ y: first.current, animated: false });
  }, []);

  const pick = (next: string) => {
    onPick(next);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };

  return (
    <View style={[styles.page, { paddingTop: insets.top + 4 }]}>
      <TopBar title="Choose a seat" color={colors.onViolet} onBack={onBack} />
      <ScrollView ref={list} style={{ flex: 1 }} contentContainerStyle={styles.air}>
        <View
          role="radiogroup"
          aria-label="Seats"
          style={[
            styles.plane,
            {
              width: size * 6 + aisle + 16,
              paddingTop: nose,
              borderTopLeftRadius: nose * 1.25,
              borderTopRightRadius: nose * 1.25,
            },
          ]}
        >
          <View style={styles.cockpit} />
          {Array.from({ length: ROWS }, (_, index) => index + 1).map((row) => (
            <Row
              key={row}
              row={row}
              size={size}
              aisle={aisle}
              chosen={Number.parseInt(seat, 10) === row ? seat.slice(-1) : ""}
              onPick={pick}
            />
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <View style={styles.choice}>
          <Text aria-live="polite" maxFontSizeMultiplier={1.1} style={styles.seat}>
            {seat}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.place}>
            {placeOf(seat)}
            {extra > 0 && `, more legroom €${extra}`}
          </Text>
        </View>
        <Main label={`Take this seat, €${euros + extra} in all`} onPress={onNext} />
      </View>
    </View>
  );
}

type RowProps = {
  row: number;
  size: number;
  aisle: number;
  chosen: string;
  onPick: (seat: string) => void;
};

const Row = memo(function Row({ row, size, aisle, chosen, onPick }: RowProps) {
  const number = (
    <Text
      key="aisle"
      aria-hidden
      maxFontSizeMultiplier={1}
      style={[styles.number, { width: aisle }]}
    >
      {row}
    </Text>
  );
  const seats = LETTERS.map((letter) => {
    const id = `${row}${letter}`;
    const taken = TAKEN.includes(id);
    const on = chosen === letter;
    return (
      <Pressable
        key={letter}
        role="radio"
        aria-checked={on}
        aria-disabled={taken}
        aria-label={`${id}, ${placeOf(id)}${taken ? ", taken" : ""}`}
        disabled={taken}
        onPress={() => onPick(id)}
        style={{ width: size, height: size, padding: 3 }}
      >
        {({ pressed }) => (
          <View
            style={[styles.cell, taken ? styles.taken : styles.free, (on || pressed) && styles.on]}
          >
            {!taken && (
              <Text
                maxFontSizeMultiplier={1.1}
                style={[styles.letter, on && { color: colors.white }]}
              >
                {letter}
              </Text>
            )}
          </View>
        )}
      </Pressable>
    );
  });
  return (
    <View style={[styles.row, row === ROOMY.row && { marginTop: size * 0.45 }]}>
      {seats.slice(0, 3)}
      {number}
      {seats.slice(3)}
    </View>
  );
});

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.violet },
  air: { alignItems: "center", paddingTop: 12 },
  plane: { alignItems: "center", paddingBottom: 20, backgroundColor: colors.white },
  cockpit: {
    position: "absolute",
    top: 26,
    width: 92,
    height: 30,
    backgroundColor: colors.ink,
    borderTopLeftRadius: 46,
    borderTopRightRadius: 46,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  row: { flexDirection: "row", alignItems: "center" },
  number: {
    ...tight,
    textAlign: "center",
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.muted,
  },
  cell: { flex: 1, alignItems: "center", justifyContent: "center", borderRadius: 12 },
  free: { backgroundColor: colors.pink },
  // Taken seats are only an outline: nothing there to press.
  taken: { borderWidth: 2, borderColor: colors.pink },
  on: { backgroundColor: colors.violet },
  letter: { ...tight, fontFamily: fonts.medium, fontSize: 17, color: colors.ink },
  foot: { gap: 12, paddingHorizontal: 24, paddingTop: 14, backgroundColor: colors.white },
  choice: { flexDirection: "row", alignItems: "baseline", gap: 12 },
  seat: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: -1,
    color: colors.ink,
  },
  place: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 17, color: colors.muted },
});
