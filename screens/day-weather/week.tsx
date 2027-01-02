import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Place } from "./data";
import { useTabSpace } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { place: Place; day: number; onDay: (day: number) => void };

/** Seven thin bars on one scale of degrees. The gold one is the day to be outside. */
export function Week({ place, day, onDay }: Props) {
  const insets = useSafeAreaInsets();
  const bottom = useTabSpace();
  const { height } = useWindowDimensions();
  const { week, best } = place;
  const low = Math.min(...week.map((one) => one.low));
  const high = Math.max(...week.map((one) => one.high));
  // The bars take the height that the words leave.
  const size = Math.min(height * 0.17, 150);
  const scale = Math.max(104, Math.min(height - insets.top - bottom - size - 300, 320));
  const per = scale / (high - low);
  const open = week[day];

  return (
    <ScrollView
      style={[styles.page, { marginBottom: bottom }]}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 18 }]}
    >
      <View style={styles.head}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, height < 640 && styles.titleSmall]}
        >
          {best === 1 ? "Tomorrow" : week[best].name} is the day to be outside
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.place}>
          {place.name}, next seven days
        </Text>
      </View>

      <View role="radiogroup" aria-label="Day" style={styles.chart}>
        {week.map((one, index) => {
          const gold = index === best;
          const chosen = index === day;
          return (
            <Pressable
              key={one.name}
              role="radio"
              aria-checked={chosen}
              aria-label={`${one.name}, ${one.low} to ${one.high} degrees, ${one.rain ? `${one.rain} millimetres of rain` : "dry"}${gold ? ", best day to be outside" : ""}`}
              onPress={() => onDay(index)}
              style={({ pressed }) => [styles.day, pressed && { opacity: 0.6 }]}
            >
              <View style={{ height: scale + 52, paddingTop: (high - one.high) * per }}>
                <Text maxFontSizeMultiplier={1.1} style={styles.number}>
                  {one.high}
                </Text>
                <View
                  style={[
                    styles.bar,
                    { height: (one.high - one.low) * per },
                    one.rain > 0 && { backgroundColor: colors.wet },
                    gold && styles.gold,
                  ]}
                />
                <Text maxFontSizeMultiplier={1.1} style={[styles.number, styles.cool]}>
                  {one.low}
                </Text>
              </View>
              {/* One line for about every three millimetres. */}
              <View style={styles.rain}>
                {[1, 4, 7, 10].map(
                  (from) => one.rain >= from && <View key={from} style={styles.drop} />,
                )}
              </View>
              <View style={[styles.name, chosen && { backgroundColor: colors.ink }]}>
                <Text
                  maxFontSizeMultiplier={1.05}
                  style={[styles.short, chosen && { color: colors.light }]}
                >
                  {one.name.slice(0, 3)}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      <View aria-live="polite" style={styles.open}>
        <Text
          maxFontSizeMultiplier={1}
          style={[styles.degrees, { fontSize: size, lineHeight: size }]}
        >
          {open.high}°
        </Text>
        <View style={styles.words}>
          <Text maxFontSizeMultiplier={1.2} style={styles.says}>
            {open.says}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.fact}>
            {open.rain ? `${open.rain} mm of rain` : "No rain"}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  content: { flexGrow: 1, justifyContent: "space-between", gap: 20 },
  head: { gap: 8, paddingHorizontal: 24 },
  title: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  titleSmall: { fontSize: 26, lineHeight: 31 },
  place: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  chart: { flexDirection: "row", paddingHorizontal: 6 },
  day: { flex: 1, alignItems: "center" },
  number: {
    ...tight,
    height: 26,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 20,
    textAlign: "center",
    color: colors.ink,
  },
  cool: { paddingTop: 6, fontFamily: fonts.body, color: colors.muted },
  bar: { alignSelf: "center", width: 5, borderRadius: 3, backgroundColor: colors.bar },
  gold: { width: 18, borderRadius: 9, backgroundColor: colors.sun },
  rain: { flexDirection: "row", alignItems: "center", gap: 4, height: 28 },
  drop: { width: 2, height: 16, backgroundColor: colors.ink, transform: [{ rotate: "12deg" }] },
  name: {
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    height: 34,
    marginHorizontal: 2,
    borderRadius: 17,
  },
  short: { ...tight, fontFamily: fonts.bold, fontSize: 15, lineHeight: 20, color: colors.ink },
  open: { flexDirection: "row", alignItems: "center", gap: 18, paddingHorizontal: 24 },
  degrees: { ...tight, marginLeft: -3, fontFamily: fonts.figure, color: colors.ink },
  words: { flex: 1, gap: 6 },
  says: { ...tight, fontFamily: fonts.bold, fontSize: 19, lineHeight: 25, color: colors.ink },
  fact: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
});
