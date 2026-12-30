import { ArrowDownUp } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { LinearTransition, ReduceMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { STATIONS, station, type Trip } from "./data";
import { Main } from "./parts";
import { Days, Passing, Travellers } from "./pickers";
import { colors, fonts, tight } from "./theme";

type Props = { trip: Trip; onChange: (part: Partial<Trip>) => void; onFind: () => void };

export function Search({ trip, onChange, onFind }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [picking, setPicking] = useState<"from" | "to" | null>(null);
  const low = height < 640;
  const size = Math.min(width * 0.117, height * 0.078, 56);
  const swap = () => onChange({ from: trip.to, to: trip.from });

  const pick = (id: string) => {
    // Choosing the station at the other end turns the trip round.
    if (picking && id !== trip[picking]) {
      if (id === trip.from || id === trip.to) swap();
      else onChange({ [picking]: id });
    }
    setPicking(null);
  };

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.above} />
        <View style={styles.sky}>
          <View style={[styles.top, { paddingTop: insets.top + (low ? 14 : 20) }]}>
            <View style={styles.names}>
              {(["from", "to"] as const).map((end) => (
                <Animated.View
                  key={trip[end]}
                  layout={LinearTransition.duration(320).reduceMotion(ReduceMotion.System)}
                >
                  <Pressable
                    role="button"
                    aria-label={`${end === "from" ? "From" : "To"} ${station(trip[end])?.name}, change`}
                    aria-expanded={picking === end}
                    onPress={() => setPicking(picking === end ? null : end)}
                    style={({ pressed }) => [styles.name, pressed && { opacity: 0.7 }]}
                  >
                    <View style={[styles.stop, end === "to" && styles.goal]} />
                    <Text
                      numberOfLines={1}
                      maxFontSizeMultiplier={1.05}
                      style={[
                        styles.nameWord,
                        { fontSize: size, lineHeight: size * 1.24 },
                        picking === end && styles.open,
                      ]}
                    >
                      {station(trip[end])?.name}
                    </Text>
                  </Pressable>
                </Animated.View>
              ))}
              <View style={[styles.way, { top: size * 0.62 + 16, height: size * 1.24 - 14 }]} />
            </View>
            <Pressable
              role="button"
              aria-label="Swap the two stations"
              onPress={swap}
              style={({ pressed }) => [styles.swap, pressed && { opacity: 0.8 }]}
            >
              <ArrowDownUp size={24} color={colors.cobalt} />
            </Pressable>
          </View>
          {/* The stations stand in line order, so a trip to a later one drives to the right. */}
          <Passing
            right={(station(trip.from)?.at ?? 0) < (station(trip.to)?.at ?? 0)}
            car={Math.min(width * 0.36, height * 0.17)}
            space={low ? 14 : 20}
          />
        </View>

        <View style={[styles.sheet, low ? styles.lowSheet : styles.tallSheet]}>
          {picking ? (
            <View role="radiogroup" aria-label="Station">
              {STATIONS.map((one) => (
                <Pressable
                  key={one.id}
                  role="radio"
                  aria-checked={trip[picking] === one.id}
                  onPress={() => pick(one.id)}
                  style={({ pressed }) => [styles.station, pressed && { opacity: 0.6 }]}
                >
                  <Text style={[styles.stationWord, trip[picking] === one.id && styles.chosen]}>
                    {one.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <>
              <Days day={trip.day} onChange={(day) => onChange({ day })} />
              <Travellers people={trip.people} onChange={(people) => onChange({ people })} />
            </>
          )}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <Main label="Find trains" onPress={onFind} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  above: {
    position: "absolute",
    top: -600,
    left: 0,
    right: 0,
    height: 601,
    backgroundColor: colors.cobalt,
  },
  top: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 24,
    paddingRight: 20,
  },
  names: { flex: 1 },
  name: { flexDirection: "row", alignItems: "center", gap: 12 },
  nameWord: {
    ...tight,
    flex: 1,
    fontFamily: fonts.bold,
    letterSpacing: -1.6,
    color: colors.onCobalt,
  },
  open: { textDecorationLine: "underline" },
  stop: {
    width: 14,
    height: 14,
    borderWidth: 3,
    borderColor: colors.onCobalt,
    borderRadius: 7,
  },
  goal: { backgroundColor: colors.onCobalt },
  way: { position: "absolute", left: 5.5, width: 3, backgroundColor: colors.onCobalt },
  swap: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cream,
    borderRadius: 6,
  },
  sheet: { justifyContent: "center", paddingHorizontal: 24 },
  lowSheet: { gap: 14, paddingTop: 16, paddingBottom: 8 },
  // As high as the list of stations, so the train stays put when it opens.
  tallSheet: { gap: 28, minHeight: 272, paddingVertical: 16 },
  sky: { flexGrow: 1, backgroundColor: colors.cobalt },
  station: { minHeight: 48, justifyContent: "center" },
  stationWord: { ...tight, fontFamily: fonts.medium, fontSize: 20, color: colors.ink },
  chosen: { fontFamily: fonts.bold, color: colors.cobalt },
  foot: { paddingHorizontal: 24, paddingTop: 10 },
});
