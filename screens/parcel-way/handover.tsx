import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Handover, OTHER_DAYS, type Parcel, TAKERS } from "./data";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  parcel: Parcel;
  first: Handover;
  onSave: (handover: Handover) => void;
  onBack: () => void;
};

export function HandoverPage({ parcel, first, onSave, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [pick, setPick] = useState(first);
  const taker = TAKERS.find((one) => one.id === pick.taker) ?? TAKERS[0];
  const digits = Math.min(width * 0.3, height * 0.15, 130);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: 16 }}>
        <View style={styles.side}>
          <Back onPress={onBack} />
          <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.title}>
            {`Who takes the ${parcel.name.split(" ").pop()}?`}
          </Text>
        </View>

        <View role="radiogroup" aria-label="Who takes it" style={styles.takers}>
          {TAKERS.map((one) => {
            const on = one.id === pick.taker;
            return (
              <Pressable
                key={one.id}
                role="radio"
                aria-checked={on}
                onPress={() => setPick({ ...pick, taker: one.id })}
                style={styles.taker}
              >
                <View style={[styles.ring, on && styles.ringOn]} />
                <View style={styles.words}>
                  <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                    {one.name}
                  </Text>
                  <Text maxFontSizeMultiplier={1.3} style={styles.detail}>
                    {one.detail}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View aria-live="polite" style={[styles.code, { minHeight: digits * 1.26 + 44 }]}>
          {taker?.code && (
            <Text
              aria-label={`Code ${taker.code.split("").join(" ")}`}
              maxFontSizeMultiplier={1}
              style={[styles.digits, { fontSize: digits, lineHeight: digits * 1.26 }]}
            >
              {taker.code}
            </Text>
          )}
          <Text maxFontSizeMultiplier={1.2} style={styles.note}>
            {taker?.codeNote}
          </Text>
        </View>

        <View role="radiogroup" aria-label="Day" style={styles.days}>
          {[parcel.day, ...OTHER_DAYS].map((day) => {
            const on = day === pick.day;
            return (
              <Pressable
                key={day}
                role="radio"
                aria-checked={on}
                onPress={() => setPick({ ...pick, day })}
                style={[styles.day, on && { backgroundColor: colors.navy }]}
              >
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.dayWord, on && { color: colors.white }]}
                >
                  {width < 350 && day.length > 7 ? `${day.slice(0, 3)}` : day}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button
          word={taker?.code ? "Hand it over" : "I will be there"}
          ground={colors.cobalt}
          color={colors.white}
          onPress={() => onSave(pick)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.yellow },
  side: { paddingHorizontal: 22 },
  title: {
    ...tight,
    marginTop: 4,
    fontFamily: fonts.heavy,
    fontSize: 36,
    lineHeight: 41,
    letterSpacing: -1.4,
    color: colors.navy,
  },
  takers: { marginTop: 14 },
  taker: {
    minHeight: 66,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 22,
  },
  ring: { width: 28, height: 28, borderWidth: 3, borderColor: colors.navy, borderRadius: 14 },
  ringOn: { borderWidth: 9 },
  words: { flex: 1 },
  name: { ...tight, fontFamily: fonts.medium, fontSize: 19, lineHeight: 25, color: colors.navy },
  detail: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.navy },
  code: {
    justifyContent: "center",
    marginTop: 14,
    paddingHorizontal: 22,
    paddingTop: 4,
    paddingBottom: 18,
    backgroundColor: colors.white,
  },
  digits: {
    ...tight,
    fontFamily: fonts.heavy,
    letterSpacing: -3,
    fontVariant: ["tabular-nums"],
    color: colors.cobalt,
  },
  note: { ...tight, fontFamily: fonts.medium, fontSize: 16, lineHeight: 22, color: colors.navy },
  days: { flexDirection: "row", gap: 8, marginTop: 18, paddingHorizontal: 16 },
  day: {
    flexGrow: 1,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    backgroundColor: colors.yellowLight,
    borderRadius: 14,
  },
  dayWord: { ...tight, fontFamily: fonts.medium, fontSize: 16, color: colors.navy },
  foot: { paddingTop: 10, paddingHorizontal: 16 },
});
