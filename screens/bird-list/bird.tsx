import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BirdShape, sizeOf } from "./bird-shape";
import { type BirdId, birdOf, list, MONTHS, type Note, SHAPES } from "./data";
import { HAND, Hand } from "./hand";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { id: BirdId; notes: Note[]; onNote: () => void; onBack: () => void };

export function BirdPage({ id, notes, onNote, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const bird = birdOf(id);
  const title = Math.min(width * 0.165, 72);
  // As large as the page allows, whatever its shape.
  const room = Math.min(height * 0.36, 330);
  const shape = SHAPES[id];
  const tall = Math.min(room, ((width - 48) * shape.foot) / shape.size[0]);
  const big = sizeOf(id, tall);

  // Hand and bird in one scale, so the smaller one really is smaller.
  const real = shape.foot * shape.cm;
  const perCm = Math.min(
    150 / Math.max(real, HAND.high),
    (width - 110) / (HAND.wide + shape.size[0] * shape.cm),
  );

  const [first, last] = bird.here;
  const seen = [...new Set(notes.filter((one) => one.bird === id).map((one) => one.month))].sort(
    (a, b) => a - b,
  );
  const allYear = first === 0 && last === 11;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} bounces={false}>
        <View style={[styles.side, { paddingTop: insets.top + 4 }]}>
          <Back onPress={onBack} />
          <Text
            role="heading"
            maxFontSizeMultiplier={1}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.22 }]}
          >
            {bird.name}
          </Text>
        </View>
        <View aria-hidden style={[styles.perch, { height: room + 20 }]}>
          <View style={{ height: big.height, marginBottom: tall - big.height, zIndex: 1 }}>
            <BirdShape id={id} tall={tall} />
          </View>
          <View style={styles.wire} />
        </View>
        {/* A tail may hang below the wire. */}
        <View style={[styles.body, { paddingTop: 20 + Math.max(0, big.height - tall - 8) }]}>
          {bird.look.map((line) => (
            <Text key={line} maxFontSizeMultiplier={1.3} style={styles.look}>
              {line}
            </Text>
          ))}
          <View aria-hidden style={styles.scale}>
            <Hand perCm={perCm} />
            <BirdShape id={id} tall={real * perCm} />
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.words}>
            {bird.size}, next to your hand
          </Text>
          <View aria-hidden style={styles.months}>
            {MONTHS.map((name, month) => (
              <View key={name} style={styles.month}>
                <View style={styles.dotBox}>
                  {seen.includes(month) && <View style={styles.dot} />}
                </View>
                <View
                  style={[
                    styles.bar,
                    {
                      backgroundColor: month >= first && month <= last ? colors.green : colors.sky,
                    },
                  ]}
                />
                <Text maxFontSizeMultiplier={1} style={styles.letter}>
                  {name[0]}
                </Text>
              </View>
            ))}
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.words}>
            {allYear ? "Here all year" : `Here from ${MONTHS[first]} to ${MONTHS[last]}`}.{" "}
            {seen.length > 0
              ? `You noted it in ${list(seen.map((month) => MONTHS[month] ?? ""))}.`
              : "Not on your list yet."}
          </Text>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button word="Write it down" onPress={onNote} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  side: { paddingHorizontal: 20, backgroundColor: colors.sky },
  title: { ...tight, fontFamily: fonts.strong, letterSpacing: -2.5, color: colors.green },
  perch: { alignItems: "center", justifyContent: "flex-end", backgroundColor: colors.sky },
  wire: { alignSelf: "stretch", height: 5, backgroundColor: colors.green },
  body: { paddingHorizontal: 20 },
  look: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 22,
    lineHeight: 27,
    paddingVertical: 6,
    color: colors.green,
  },
  scale: { flexDirection: "row", alignItems: "flex-end", gap: 26, marginTop: 30 },
  words: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 25,
    marginTop: 12,
    color: colors.greenSoft,
  },
  months: { flexDirection: "row", gap: 3, marginTop: 30 },
  month: { flex: 1, alignItems: "center" },
  dotBox: { height: 18 },
  dot: { width: 11, height: 11, borderRadius: 6, backgroundColor: colors.berry },
  bar: { alignSelf: "stretch", height: 8 },
  letter: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    marginTop: 5,
    color: colors.greenSoft,
  },
  foot: { paddingTop: 10, paddingHorizontal: 20, backgroundColor: colors.white },
});
