import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FLIGHTS, type Flight, LASTS, ROUTE } from "./data";
import { Main } from "./parts";
import { Route, useSky } from "./route";
import { colors, fonts, lights, tight } from "./theme";

type Props = { flight: Flight; onPick: (id: string) => void; onNext: () => void };

export function Flights({ flight, onPick, onNext }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const low = height < 640;
  const sky = useSky(flight.light);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <Animated.View
          style={[
            styles.sky,
            { paddingTop: insets.top + (low ? 14 : 22), paddingBottom: low ? 18 : 28 },
            sky,
          ]}
        >
          <Animated.View style={[styles.above, sky]} />
          <Text
            role="heading"
            maxFontSizeMultiplier={1.3}
            style={[styles.title, { color: lights[flight.light].text }]}
          >
            {ROUTE.day}
          </Text>
          <View style={{ flex: 1, minHeight: low ? 6 : 20 }} />
          <Route
            flight={flight}
            width={width - 48}
            tall={Math.min(height * 0.17, 160)}
            size={Math.min(width * 0.165, height * 0.09, 72)}
          />
        </Animated.View>

        <View role="radiogroup" aria-label="Flights" style={styles.list}>
          {FLIGHTS.map((one) => {
            const on = one.id === flight.id;
            return (
              <Pressable
                key={one.id}
                role="radio"
                aria-checked={on}
                onPress={() => onPick(one.id)}
                style={[styles.row, { minHeight: low ? 66 : 78 }, on && styles.rowOn]}
              >
                <View style={{ flex: 1, gap: 3 }}>
                  <Text maxFontSizeMultiplier={1.3} style={styles.time}>
                    {one.leaves} to {one.lands}
                  </Text>
                  <Text style={styles.facts}>
                    {LASTS}
                    {one.note && `, ${one.note}`}
                  </Text>
                </View>
                <Text maxFontSizeMultiplier={1.3} style={styles.price}>
                  €{one.euros}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <Main label="Choose a seat" onPress={onNext} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  above: { position: "absolute", top: -600, left: 0, right: 0, height: 601 },
  sky: { flexGrow: 1, paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.bold, fontSize: 28, lineHeight: 34, letterSpacing: -0.6 },
  list: { paddingHorizontal: 12, paddingTop: 12, gap: 2 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 2,
    borderColor: "transparent",
    borderRadius: 20,
  },
  rowOn: { borderColor: colors.violet },
  time: { ...tight, fontFamily: fonts.medium, fontSize: 20, lineHeight: 26, color: colors.ink },
  facts: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  price: { ...tight, fontFamily: fonts.bold, fontSize: 20, color: colors.ink },
  foot: { paddingHorizontal: 24, paddingTop: 12 },
});
