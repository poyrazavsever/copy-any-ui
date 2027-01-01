import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ROUTES, type RouteId } from "./data";
import { RouteMap } from "./map";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";
import { sumUp, time, trackOf } from "./track";

type Props = { first: RouteId; onRide: (id: RouteId) => void };

export function RoutePage({ first, onRide }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [id, setId] = useState(first);
  const map = Math.min(width, height * 0.5);

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 8 }}
        bounces={false}
      >
        <View style={styles.map}>
          <RouteMap id={id} width={map} />
        </View>
        <View role="radiogroup" aria-label="Round" style={styles.list}>
          {ROUTES.map((one) => {
            const on = one.id === id;
            const { km } = trackOf(one.id);
            const { climb, minutes } = sumUp(one.id, km);
            const color = on ? colors.ink : colors.road;
            return (
              <Pressable
                key={one.id}
                role="radio"
                aria-checked={on}
                aria-label={`${one.name}, ${km} kilometres, ${climb} metres up, ${time(minutes)}`}
                onPress={() => setId(one.id)}
                style={[styles.row, on && { backgroundColor: colors.road }]}
              >
                <View style={styles.flex}>
                  <Text maxFontSizeMultiplier={1.1} style={[styles.name, { color }]}>
                    {one.name}
                  </Text>
                  <Text
                    maxFontSizeMultiplier={1.1}
                    style={[styles.facts, { color: on ? colors.inkMuted : colors.muted }]}
                  >
                    {climb} m up, {time(minutes)}
                  </Text>
                </View>
                <Text maxFontSizeMultiplier={1} style={[styles.km, { color }]}>
                  {km.toFixed(0)}
                  <Text style={styles.unit}> km</Text>
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={{ paddingBottom: insets.bottom, backgroundColor: colors.pink }}>
        <Button word="Ride this round" onPress={() => onRide(id)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.asphalt },
  flex: { flex: 1 },
  map: { flexGrow: 1, alignItems: "center", justifyContent: "center" },
  list: { borderTopWidth: 1, borderColor: colors.raised },
  row: {
    minHeight: 82,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderColor: colors.raised,
  },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 21, lineHeight: 27 },
  facts: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23 },
  km: { ...tight, fontFamily: fonts.big, fontSize: 48, lineHeight: 54, letterSpacing: -0.5 },
  unit: { fontFamily: fonts.strong, fontSize: 18, letterSpacing: 0 },
});
