import { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";
import { type Film, MOST, money, name, PRICE, ROWS, SEATS, type Show, TAKEN } from "./data";
import { Back, Main } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  film: Film;
  show: Show;
  seats: string[];
  onToggle: (seat: string) => void;
  onBuy: () => void;
  onBack: () => void;
};

export function Seats({ film, show, seats, onToggle, onBuy, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const side = Math.max(4, (Math.min(width, 440) - 400) / 2 + 16);
  const cell = Math.max(44, Math.min((width - side * 2) / SEATS.length, height * 0.066, 54));
  const hall = cell * SEATS.length;
  // Tall phones get a little more air between the rows.
  const gap = Math.max(0, Math.min(8, (height - 700) * 0.05));
  const bend = cell * 0.055;

  return (
    <View style={styles.page}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 4 }]}
      >
        <View style={styles.bar}>
          <Back onPress={onBack} />
          <View style={{ flex: 1 }}>
            <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
              {name(film)}
            </Text>
            <Text style={styles.show}>
              {show.time}, hall {show.hall}
            </Text>
          </View>
        </View>

        <View style={styles.middle}>
          <Screen width={hall} height={cell * 1.7} />
          <View style={{ width: hall, marginTop: cell * -0.35 }}>
            {ROWS.map((row) => (
              <View key={row} style={{ flexDirection: "row", marginBottom: gap }}>
                {SEATS.map((number) => {
                  const seat = `${row}${number}`;
                  const middle = (SEATS.length + 1) / 2;
                  return (
                    // The rows bend round the screen: seats at the side stand closer to it.
                    <View
                      key={seat}
                      style={{ transform: [{ translateY: -bend * (number - middle) ** 2 }] }}
                    >
                      <Seat
                        seat={seat}
                        cell={cell}
                        on={seats.includes(seat)}
                        taken={TAKEN.includes(seat)}
                        full={seats.length >= MOST}
                        onPress={() => onToggle(seat)}
                      />
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        <View aria-live="polite" style={styles.sum}>
          <Text maxFontSizeMultiplier={1.3} style={styles.chosen}>
            {seats.length > 0 ? seats.join(", ") : "Pick your seats"}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.money}>
            {money(seats.length * PRICE)}
          </Text>
        </View>
        <Main
          label={seats.length > 1 ? `Buy ${seats.length} tickets` : "Buy ticket"}
          off={seats.length === 0}
          onPress={onBuy}
        />
      </View>
    </View>
  );
}

/** The lit screen and the light it throws on the first rows. */
function Screen({ width, height }: { width: number; height: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 340 80" preserveAspectRatio="none" aria-hidden>
      <Defs>
        <LinearGradient id="light" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={colors.cream} stopOpacity={0.34} />
          <Stop offset="1" stopColor={colors.cream} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path d="M34 6Q170 26 306 6L340 80H0Z" fill="url(#light)" />
      <Path
        d="M34 6Q170 26 306 6"
        stroke={colors.cream}
        strokeWidth={7}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

type SeatProps = {
  seat: string;
  cell: number;
  on: boolean;
  taken: boolean;
  full: boolean;
  onPress: () => void;
};

function Seat({ seat, cell, on, taken, full, onPress }: SeatProps) {
  const still = useReducedMotion();
  const size = useSharedValue(on ? 1 : 0.72);

  useEffect(() => {
    const to = on ? 1 : 0.72;
    size.set(still ? to : withSpring(to, { stiffness: 380, damping: 17 }));
  }, [on, still, size]);

  const grow = useAnimatedStyle(() => ({ transform: [{ scale: size.get() }] }));
  const round = { width: cell * 0.88, height: cell * 0.88, borderRadius: cell * 0.44 };
  return (
    <Pressable
      role="checkbox"
      aria-checked={on}
      aria-label={`Row ${seat[0]}, seat ${seat.slice(1)}${taken ? ", taken" : ""}`}
      aria-disabled={taken || (full && !on)}
      disabled={taken || (full && !on)}
      onPress={onPress}
      style={[styles.cell, { width: cell, height: cell }]}
    >
      <Animated.View
        style={[styles.seat, round, on && styles.seatOn, taken && styles.seatTaken, grow]}
      >
        {on && (
          <Text maxFontSizeMultiplier={1} style={styles.number}>
            {seat}
          </Text>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.plum },
  content: { flexGrow: 1 },
  bar: { flexDirection: "row", gap: 4, paddingHorizontal: 20 },
  title: {
    ...tight,
    fontFamily: fonts.poster,
    fontSize: 32,
    lineHeight: 44,
    textTransform: "uppercase",
    color: colors.cream,
  },
  show: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  middle: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingVertical: 14 },
  cell: { alignItems: "center", justifyContent: "center" },
  seat: { alignItems: "center", justifyContent: "center", backgroundColor: colors.seat },
  seatOn: { backgroundColor: colors.pink },
  seatTaken: { backgroundColor: colors.plumSoft },
  number: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  foot: { gap: 14, paddingHorizontal: 24, paddingTop: 12 },
  sum: { flexDirection: "row", alignItems: "center", gap: 12 },
  chosen: {
    ...tight,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 19,
    lineHeight: 26,
    color: colors.cream,
  },
  money: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 24,
    fontVariant: ["tabular-nums"],
    color: colors.cream,
  },
});
