import { ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Action } from "./action";
import { byPart, clock, hundreds, metres, type Part, pace, type Swim } from "./data";
import { colors, fonts, tight } from "./theme";

const HIGH = 104;

type Props = {
  plan: Part[];
  swim: Swim;
  note: string;
  onNote: (note: string) => void;
  onSave: () => void;
};

/** Everything on this page is worked out from the lengths you counted. */
export function Done({ plan, swim, note, onNote, onSave }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const seconds = swim[swim.length - 1] ?? 0;
  const each = hundreds(swim);
  const slowest = Math.max(...each);
  const fastest = Math.min(...each);

  return (
    <View style={styles.page}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 20 }}
      >
        <View style={styles.side}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1}
            style={[styles.title, { fontSize: width * 0.2, lineHeight: width * 0.23 }]}
          >
            {metres(swim.length)}
            <Text style={{ fontSize: width * 0.09 }}> m</Text>
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.about}>
            {swim.length} {swim.length === 1 ? "length" : "lengths"} in {clock(seconds)}
          </Text>
        </View>

        <View style={styles.pace}>
          <Text maxFontSizeMultiplier={1.1} style={styles.number}>
            {pace(seconds, swim.length)}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.per}>
            for 100 metres, on average
          </Text>
          {each.length > 1 && (
            <>
              <View
                role="img"
                aria-label={`Each hundred: ${each.map(clock).join(", ")}`}
                style={styles.bars}
              >
                {each.map((one, index) => (
                  <View
                    // biome-ignore lint/suspicious/noArrayIndexKey: hundreds stay in the order they were swum
                    key={index}
                    style={[
                      styles.bar,
                      {
                        height: (one / slowest) * HIGH,
                        backgroundColor: one === fastest ? colors.red : colors.ink,
                      },
                    ]}
                  />
                ))}
              </View>
              <Text maxFontSizeMultiplier={1.2} style={styles.best}>
                Fastest hundred {clock(fastest)}, slowest {clock(slowest)}
              </Text>
            </>
          )}
        </View>

        <View style={styles.side}>
          {byPart(plan, swim).map(({ part, lengths, seconds: time }) => (
            <View key={part.id} style={styles.row}>
              <View style={styles.words}>
                <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                  {part.stroke}
                </Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.small}>
                  {part.name}, {metres(lengths)} m
                </Text>
              </View>
              <Text maxFontSizeMultiplier={1.1} style={styles.name}>
                {clock(time)}
              </Text>
            </View>
          ))}
          <TextInput
            aria-label="A note about this swim"
            value={note}
            onChangeText={onNote}
            multiline
            placeholder="How was the water?"
            placeholderTextColor={colors.muted}
            maxFontSizeMultiplier={1.3}
            style={styles.note}
          />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Action label="Save this swim" onPress={onSave} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  side: { paddingHorizontal: 20 },
  title: { ...tight, letterSpacing: -2, fontFamily: fonts.number, color: colors.ink },
  about: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 26, color: colors.ink },
  pace: {
    marginTop: 22,
    marginBottom: 10,
    marginHorizontal: 12,
    padding: 20,
    borderRadius: 28,
    backgroundColor: colors.water,
  },
  number: { ...tight, fontFamily: fonts.strong, fontSize: 40, lineHeight: 48, color: colors.ink },
  per: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.ink },
  bars: { height: HIGH, marginTop: 18, flexDirection: "row", alignItems: "flex-end", gap: 5 },
  bar: { flex: 1, borderRadius: 7 },
  best: {
    ...tight,
    marginTop: 12,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.ink,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 11 },
  words: { flex: 1 },
  name: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 17,
    lineHeight: 24,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  small: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  note: {
    ...tight,
    minHeight: 84,
    marginTop: 12,
    padding: 18,
    borderRadius: 22,
    textAlignVertical: "top",
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    backgroundColor: colors.mist,
    color: colors.ink,
  },
  foot: { paddingHorizontal: 20, paddingTop: 10 },
});
