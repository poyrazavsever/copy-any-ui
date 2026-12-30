import { useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { balance, coveredBySun, DAY, kilo } from "./data";
import { SunChart } from "./sun-chart";
import { colors, fonts, tight } from "./theme";

type Props = { used: number[]; hour: number; onHour: (hour: number) => void };

export function Today({ used, hour, onHour }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [tall, setTall] = useState(0);
  const small = height < 640;
  const solar = DAY.solar[hour] ?? 0;
  const need = used[hour] ?? 0;
  const later = hour > DAY.now;
  const says = `${hour}:00, solar ${kilo(solar)}, used ${kilo(need)} kilowatt hours`;

  return (
    <ScrollView
      alwaysBounceVertical={false}
      contentContainerStyle={[styles.page, { paddingTop: insets.top + (small ? 12 : 22) }]}
    >
      <View role="heading" aria-label={`${coveredBySun(used)}% of today's power is solar`}>
        <Text
          maxFontSizeMultiplier={1.1}
          style={[styles.share, small && { fontSize: 60, lineHeight: 64 }]}
        >
          {coveredBySun(used)}%
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.about}>
          of today’s power is solar
        </Text>
      </View>

      <View style={styles.chart} onLayout={(event) => setTall(event.nativeEvent.layout.height)}>
        {tall > 0 && (
          <View style={StyleSheet.absoluteFill}>
            <SunChart
              width={width - 40}
              height={tall}
              used={used}
              hour={hour}
              says={says}
              onHour={onHour}
            />
          </View>
        )}
      </View>

      <View style={styles.reading}>
        <View style={styles.when}>
          <Text maxFontSizeMultiplier={1.2} style={styles.hour}>
            {hour}:00
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.balance}>
            {balance(solar, need, later)}
          </Text>
        </View>
        <View style={styles.pair}>
          <Reading
            name={later ? "Solar, expected" : "Solar"}
            color={colors.sun}
            value={kilo(solar)}
          />
          <Reading name={later ? "Use, expected" : "Used"} color={colors.use} value={kilo(need)} />
        </View>
      </View>
    </ScrollView>
  );
}

function Reading({ name, color, value }: { name: string; color: string; value: string }) {
  return (
    <View style={styles.one}>
      <View style={styles.key}>
        <View style={[styles.swatch, { backgroundColor: color }]} />
        <Text maxFontSizeMultiplier={1.2} style={styles.name}>
          {name}
        </Text>
      </View>
      <Text maxFontSizeMultiplier={1.2} style={styles.value}>
        {value} <Text style={styles.unit}>kWh</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 16 },
  share: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 84,
    lineHeight: 88,
    letterSpacing: -4,
    fontVariant: ["tabular-nums"],
    color: colors.words,
  },
  about: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.muted },
  chart: { flexGrow: 1, minHeight: 212, maxHeight: 440, marginVertical: 16 },
  reading: { gap: 14 },
  when: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", columnGap: 12 },
  hour: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.6,
    fontVariant: ["tabular-nums"],
    color: colors.words,
  },
  balance: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.words },
  pair: { flexDirection: "row", gap: 20 },
  one: { flex: 1, gap: 4 },
  key: { flexDirection: "row", alignItems: "center", gap: 8 },
  swatch: { width: 12, height: 12, borderRadius: 2 },
  name: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  value: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.8,
    fontVariant: ["tabular-nums"],
    color: colors.words,
  },
  unit: { fontFamily: fonts.body, fontSize: 17, letterSpacing: 0, color: colors.muted },
});
