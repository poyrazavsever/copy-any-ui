import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, day, lasting, station, stopsWord, type Train, type Trip } from "./data";
import { Back, Main, TrainDrawing } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { trip: Trip; train: Train; onBack: () => void; onDone: () => void };

export function Ticket({ trip, train, onBack, onDone }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const [torn, setTorn] = useState(false);
  const tear = useSharedValue(0);
  const low = height < 700;
  const size = Math.min(width * (trip.people === 1 ? 0.27 : 0.2), height * 0.14, 124);
  const seats =
    trip.people === 1 ? `${train.seat}` : `${train.seat}–${train.seat + trip.people - 1}`;

  useEffect(() => {
    const to = torn ? 1 : 0;
    tear.set(still ? to : withTiming(to, { duration: 520, easing: Easing.out(Easing.back(1.4)) }));
  }, [torn, still, tear]);

  // The stub hangs on its left corner, so the paper opens from the right.
  const stub = useAnimatedStyle(() => ({
    transform: [{ translateY: tear.get() * 14 }, { rotate: `${tear.get() * 3.4}deg` }],
  }));

  const use = () => {
    if (torn) return onDone();
    setTorn(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  return (
    <View style={styles.page}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 4 }]}
      >
        <View style={styles.bar}>
          <Back color={colors.onCobalt} onPress={onBack} />
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
            {day(trip.day)?.long}
          </Text>
        </View>

        <View style={[styles.paper, { paddingVertical: low ? 16 : 30, marginTop: low ? 4 : 16 }]}>
          <View style={styles.places}>
            <Place word="Coach" value={`${train.coach}`} size={size} />
            <Place word={trip.people === 1 ? "Seat" : "Seats"} value={seats} size={size} />
          </View>
          <View style={{ marginTop: low ? 14 : 36 }}>
            <Stop time={clock(train.leaves)} name={station(trip.from)?.name ?? ""} />
            <View style={[styles.between, { minHeight: Math.max(46, height * 0.11) }]}>
              <View style={styles.way} />
              <Text style={styles.lasting}>
                {lasting(train.minutes)}, {stopsWord(train.stops)}
              </Text>
            </View>
            <Stop time={clock(train.arrives)} name={station(trip.to)?.name ?? ""} goal />
          </View>
        </View>

        <Animated.View style={[styles.paper, styles.stub, stub]}>
          <View style={styles.tear} />
          <View style={styles.stubRow}>
            <View style={{ flex: 1 }}>
              <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.stubTitle}>
                {torn
                  ? "Have a good trip"
                  : trip.people === 1
                    ? "1 traveller"
                    : `${trip.people} travellers`}
              </Text>
              <Text style={styles.lasting}>Platform 3</Text>
            </View>
            <TrainDrawing cars={2} car={52} body={colors.red} glass={colors.cream} />
          </View>
        </Animated.View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <Main label={torn ? "Plan another trip" : "Use ticket"} onPress={use} />
      </View>
    </View>
  );
}

function Place({ word, value, size }: { word: string; value: string; size: number }) {
  return (
    <View aria-label={`${word} ${value}`}>
      <Text
        maxFontSizeMultiplier={1}
        style={[styles.number, { fontSize: size, lineHeight: size * 1.05 }]}
      >
        {value}
      </Text>
      <Text style={styles.word}>{word}</Text>
    </View>
  );
}

function Stop({ time, name, goal }: { time: string; name: string; goal?: boolean }) {
  return (
    <View style={styles.stop}>
      <View style={[styles.dot, goal && { backgroundColor: colors.cobalt }]} />
      <Text maxFontSizeMultiplier={1.3} style={styles.time}>
        {time}
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.name}>
        {name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cobalt },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 32 },
  bar: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 48, paddingLeft: 4 },
  title: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 20, color: colors.onCobalt },
  paper: { paddingHorizontal: 22, backgroundColor: colors.cream, borderRadius: 9 },
  places: { flexDirection: "row", justifyContent: "space-between" },
  number: {
    ...tight,
    marginLeft: -4,
    fontFamily: fonts.bold,
    letterSpacing: -2,
    color: colors.cobalt,
  },
  word: { ...tight, fontFamily: fonts.medium, fontSize: 18, color: colors.ink },
  stop: { flexDirection: "row", alignItems: "center", gap: 14 },
  dot: { width: 16, height: 16, borderWidth: 3, borderColor: colors.cobalt, borderRadius: 8 },
  time: {
    ...tight,
    minWidth: 62,
    fontFamily: fonts.bold,
    fontSize: 22,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  name: { ...tight, flex: 1, fontFamily: fonts.medium, fontSize: 22, color: colors.ink },
  between: { flexDirection: "row", alignItems: "center" },
  way: {
    alignSelf: "stretch",
    width: 3,
    marginLeft: 6.5,
    marginRight: 20.5,
    backgroundColor: colors.cobalt,
  },
  lasting: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  stub: { paddingTop: 0, paddingBottom: 24, transformOrigin: "left top" },
  tear: {
    height: 0,
    borderTopWidth: 3,
    borderStyle: "dashed",
    borderColor: colors.cobalt,
  },
  stubRow: { flexDirection: "row", alignItems: "center", gap: 14, paddingTop: 20 },
  stubTitle: { ...tight, fontFamily: fonts.bold, fontSize: 19, lineHeight: 24, color: colors.ink },
  foot: { paddingHorizontal: 20, paddingTop: 12 },
});
