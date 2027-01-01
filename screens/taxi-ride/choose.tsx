import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Car, carLong } from "./car";
import { CARS, type CarKind, clock, euros, type Pay, type Place } from "./data";
import { TownMap } from "./map";
import { Back, Button } from "./parts";
import type { Route } from "./route";
import { colors, fonts, tight } from "./theme";

const PAYS: { id: Pay; name: string }[] = [
  { id: "card", name: "Card" },
  { id: "cash", name: "Cash" },
];

type Props = {
  place: Place;
  route: Route;
  car: CarKind;
  pay: Pay;
  onCar: (car: CarKind) => void;
  onPay: (pay: Pay) => void;
  onRide: () => void;
  onBack: () => void;
};

export function Choose({ place, route, car, pay, onCar, onPay, onRide, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const row = Math.min(88, Math.max(66, height * 0.1));
  const map = Math.max(190, height - row * 3 - 168 - Math.max(insets.bottom, 12));

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <TownMap route={route} goal={place.name} width={width} height={map} top={insets.top}>
          <View style={[styles.back, { top: insets.top + 8 }]}>
            <Back onPress={onBack} />
          </View>
        </TownMap>

        <View role="radiogroup" aria-label="Kind of car" style={styles.cars}>
          {CARS.map((one) => {
            const on = one.id === car;
            const wide = one.id === "small" ? 32 : one.id === "van" ? 37 : 34;
            return (
              <Pressable
                key={one.id}
                role="radio"
                aria-checked={on}
                onPress={() => onCar(one.id)}
                style={[styles.car, { minHeight: row }, on && { backgroundColor: colors.lime }]}
              >
                <View aria-hidden style={styles.picture}>
                  <View style={{ height: carLong(one.id, wide), transform: [{ rotate: "90deg" }] }}>
                    <Car kind={one.id} width={wide} />
                  </View>
                </View>
                <View style={styles.words}>
                  <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                    {one.name}
                  </Text>
                  <Text maxFontSizeMultiplier={1.2} style={[styles.detail, on && styles.detailOn]}>
                    {`${width < 350 ? "" : "There "}${clock(one.away + place.minutes)}, ${one.seats} seats`}
                  </Text>
                </View>
                <Text maxFontSizeMultiplier={1.2} style={styles.price}>
                  {euros(place.fare[one.id])}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View role="radiogroup" aria-label="Pay" style={styles.pays}>
          {PAYS.map((one) => (
            <Pressable
              key={one.id}
              role="radio"
              aria-checked={one.id === pay}
              onPress={() => onPay(one.id)}
              style={[styles.pay, one.id === pay && styles.payOn]}
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.payWord}>
                {one.name}
              </Text>
            </Pressable>
          ))}
        </View>
        <Button word={`Order, ${euros(place.fare[car])}`} onPress={onRide} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  back: { position: "absolute", left: 16 },
  cars: { paddingTop: 8, paddingHorizontal: 8 },
  car: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  picture: { width: 86, height: 44, alignItems: "center", justifyContent: "center" },
  words: { flex: 1 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 24, color: colors.ink },
  detail: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.muted },
  detailOn: { color: colors.ink },
  price: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 19,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  foot: { gap: 12, paddingTop: 10, paddingHorizontal: 16 },
  pays: { flexDirection: "row", padding: 4, backgroundColor: colors.pale, borderRadius: 16 },
  pay: { flex: 1, minHeight: 46, alignItems: "center", justifyContent: "center", borderRadius: 12 },
  payOn: { backgroundColor: colors.white, boxShadow: "0 1px 4px rgba(16,27,63,0.16)" },
  payWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.ink },
});
