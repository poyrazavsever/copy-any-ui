import { useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DAY, HOURS, restOf, shown, total } from "./data";
import { Hills } from "./hills";
import { colors, fonts, tight } from "./theme";

type Props = { hour: number; onHour: (hour: number) => void };

export function DayPage({ hour, onHour }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [tall, setTall] = useState(0);
  const now = HOURS[hour] ?? { made: 0, used: 0, stored: 0, sold: 0, fromBattery: 0, bought: 0 };
  const big = Math.min(60, width * 0.15, height * 0.085);
  const rest = restOf(now);
  const through = total("made") + total("bought");

  return (
    <ScrollView
      alwaysBounceVertical={false}
      contentContainerStyle={[styles.page, { paddingBottom: insets.bottom + 18 }]}
    >
      <View style={styles.pair}>
        <Reading word="made" value={now.made} color={colors.sun} size={big} />
        <Reading word="used" value={now.used} color={colors.mint} size={big} />
      </View>
      <Text maxFontSizeMultiplier={1.3} style={styles.rest}>
        {DAY.name}, {hour}:00 to {hour + 1}:00{"\n"}
        {rest}
      </Text>

      <View style={styles.hills} onLayout={(event) => setTall(event.nativeEvent.layout.height)}>
        {tall > 0 && (
          <View style={StyleSheet.absoluteFill}>
            <Hills
              width={width}
              height={tall}
              hour={hour}
              says={`${hour}:00, made ${shown(now.made)}, used ${shown(now.used)} kilowatt hours. ${rest}`}
              onHour={onHour}
            />
          </View>
        )}
      </View>

      <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.title}>
        {shown(through)} kWh in, {shown(total("used") + total("sold"))} out
      </Text>
      <View style={styles.sums}>
        <Sum word="Made" value={total("made")} />
        <Sum word="Bought" value={total("bought")} />
        <View style={styles.rule} />
        <Sum word="Used" value={total("used")} />
        <Sum word="Sold" value={total("sold")} />
      </View>
    </ScrollView>
  );
}

type ReadingProps = { word: string; value: number; color: string; size: number };

function Reading({ word, value, color, size }: ReadingProps) {
  return (
    <View accessible style={styles.reading}>
      <Text
        maxFontSizeMultiplier={1}
        style={[styles.value, { fontSize: size, lineHeight: size * 1.14 }]}
      >
        {shown(value)}
      </Text>
      <View style={styles.key}>
        <View style={[styles.swatch, { backgroundColor: color }]} />
        <Text maxFontSizeMultiplier={1.2} style={styles.word}>
          kWh {word}
        </Text>
      </View>
    </View>
  );
}

function Sum({ word, value }: { word: string; value: number }) {
  return (
    <View accessible style={styles.sum}>
      <Text maxFontSizeMultiplier={1.15} style={styles.small}>
        {word}
      </Text>
      <Text maxFontSizeMultiplier={1.15} style={styles.number}>
        {shown(value)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1 },
  pair: { flexDirection: "row", paddingHorizontal: 24, paddingTop: 14 },
  reading: { flex: 1 },
  value: {
    ...tight,
    fontFamily: fonts.strong,
    letterSpacing: -2.4,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  key: { flexDirection: "row", alignItems: "center", gap: 8 },
  swatch: { width: 14, height: 14, borderRadius: 3 },
  word: { ...tight, fontFamily: fonts.medium, fontSize: 16, lineHeight: 23, color: colors.ink },
  rest: {
    ...tight,
    paddingHorizontal: 24,
    marginTop: 14,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 23,
    color: colors.inkSoft,
  },
  hills: { flexGrow: 1, minHeight: 250, maxHeight: 460, marginTop: 8, marginBottom: 18 },
  title: {
    ...tight,
    paddingHorizontal: 24,
    fontFamily: fonts.strong,
    fontSize: 18,
    lineHeight: 25,
    color: colors.ink,
  },
  sums: { flexDirection: "row", paddingHorizontal: 24, marginTop: 8, gap: 12 },
  rule: { width: 1, backgroundColor: colors.rule },
  sum: { flex: 1 },
  small: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: colors.inkSoft },
  number: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 20,
    lineHeight: 27,
    letterSpacing: -0.5,
    color: colors.ink,
  },
});
