import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Handover, type Parcel, TAKERS } from "./data";
import { Back, Button } from "./parts";
import { Road } from "./road";
import { colors, fonts, tight } from "./theme";

type Props = {
  parcel: Parcel;
  /** Only when you have changed who takes it, or the day. */
  handover?: Handover;
  onHandover: () => void;
  onBack: () => void;
};

export function Way({ parcel, handover, onHandover, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const taker = TAKERS.find((one) => one.id === handover?.taker);
  const day = handover?.day ?? parcel.day;
  const title = Math.min(width * 0.158, height * 0.085, 68);
  const row = Math.min(92, Math.max(70, (height - insets.top - insets.bottom - 330) / 5));
  // The last stop follows what you chose on the other page.
  const stops = parcel.stops.map((stop, index) =>
    index === parcel.stops.length - 1
      ? { place: taker?.end ?? stop.place, when: `${day}, ${parcel.hours}` }
      : stop,
  );

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: 16 }}>
        <View style={styles.side}>
          <Back onPress={onBack} />
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.name}>
            {parcel.name}
          </Text>
        </View>
        <Text
          aria-label={`${day}, between ${parcel.hours.replace("to", "and")}`}
          maxFontSizeMultiplier={1.05}
          style={[styles.window, { fontSize: title, lineHeight: title * 1.05 }]}
        >
          {`${day}\n${parcel.hours}`}
        </Text>
        <Road parcel={parcel} stops={stops} row={row} />
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button
          word={
            taker?.code
              ? `Code ${taker.code}, change it`
              : handover
                ? "Change it again"
                : "Not home that day?"
          }
          ground={colors.yellow}
          color={colors.navy}
          onPress={onHandover}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  side: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 22 },
  name: { ...tight, flex: 1, fontFamily: fonts.medium, fontSize: 18, color: colors.navy },
  window: {
    ...tight,
    marginTop: 10,
    marginBottom: 14,
    paddingHorizontal: 22,
    fontFamily: fonts.heavy,
    letterSpacing: -2.4,
    color: colors.cobalt,
  },
  foot: { paddingTop: 10, paddingHorizontal: 16 },
});
