import { Phone, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type CarKind, clock, DRIVER, euros, type Pay, type Place } from "./data";
import { TownMap } from "./map";
import { Button } from "./parts";
import type { Route } from "./route";
import { colors, fonts, tight } from "./theme";

/** In this sample a minute of the ride takes three seconds. Send real positions instead. */
const MINUTE = 3000;

type Props = {
  place: Place;
  route: Route;
  /** In cents. */
  fare: number;
  kind: CarKind;
  pay: Pay;
  /** Minutes already driven when the page opens. */
  first: number;
  /** When you get there, counted in minutes from now. */
  arrival: number;
  onDone: () => void;
  onCancel: () => void;
};

export function Ride({ place, route, fare, kind, pay, first, arrival, onDone, onCancel }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [driven, setDriven] = useState(first);
  const left = place.minutes - driven;
  const there = left <= 0;

  useEffect(() => {
    if (there) return;
    // The first step starts at once, so the car never stands waiting.
    const timer = setTimeout(() => setDriven(driven + 1), driven === first ? 60 : MINUTE);
    return () => clearTimeout(timer);
  }, [there, driven, first]);

  const [free, setFree] = useState(0);
  const big = Math.min(width * 0.225, height * 0.14, 100);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <View style={[styles.head, { paddingTop: insets.top + 10 }]}>
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1.05}
            style={[styles.left, { fontSize: big, lineHeight: big * 1.06 }]}
          >
            {there ? "Here" : `${left} min`}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.goal}>
            {there ? `${place.name}, ${place.street}` : `${place.name} at ${clock(arrival)}`}
          </Text>
        </View>
        {!there && (
          <Pressable
            role="button"
            aria-label="Cancel the ride"
            onPress={onCancel}
            style={({ pressed }) => [
              styles.cancel,
              { top: insets.top + 8 },
              pressed && { opacity: 0.6 },
            ]}
          >
            <X size={24} strokeWidth={2.4} color={colors.onNight} />
          </Pressable>
        )}
        <View
          style={styles.fill}
          onLayout={(event) => setFree(Math.round(event.nativeEvent.layout.height))}
        >
          <TownMap
            route={route}
            goal={place.name}
            width={width}
            height={Math.max(200, free)}
            top={0}
            driven={driven / place.minutes}
            kind={kind}
            pace={driven === first ? 0 : MINUTE}
          />
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.driver}>
          <View style={styles.words}>
            <Text maxFontSizeMultiplier={1.2} style={styles.plate}>
              {DRIVER.plate}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.name}>
              {`${DRIVER.name}, white ${kind === "small" ? "hatchback" : kind}`}
            </Text>
          </View>
          <Pressable
            role="button"
            aria-label={`Call ${DRIVER.name}`}
            onPress={() => Linking.openURL(`tel:${DRIVER.phone}`).catch(() => undefined)}
            style={({ pressed }) => [styles.call, pressed && { opacity: 0.8 }]}
          >
            <Phone size={22} strokeWidth={2.4} color={colors.white} />
          </Pressable>
        </View>
        {there ? (
          <Button
            word={pay === "cash" ? `Paid ${euros(fare)} in cash` : "Thank you, goodbye"}
            onPress={onDone}
          />
        ) : (
          <View style={styles.pay}>
            <Text maxFontSizeMultiplier={1.2} style={styles.payWord}>
              {pay === "cash" ? "Cash, in the car" : "Card, when you arrive"}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.payWord}>
              {euros(fare)}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  fill: { flex: 1, minHeight: 200 },
  head: { paddingHorizontal: 20, paddingBottom: 18 },
  left: {
    ...tight,
    fontFamily: fonts.strong,
    fontVariant: ["tabular-nums"],
    color: colors.lime,
  },
  goal: { ...tight, fontFamily: fonts.medium, fontSize: 18, lineHeight: 24, color: colors.onNight },
  cancel: {
    position: "absolute",
    right: 10,
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  foot: { paddingTop: 18, paddingHorizontal: 20, backgroundColor: colors.white },
  driver: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
  words: { flex: 1 },
  plate: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 32,
    lineHeight: 38,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  name: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  call: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.night,
    borderRadius: 16,
  },
  pay: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  payWord: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 17,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
});
