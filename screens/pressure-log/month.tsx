import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Band, dayName, MONTH, type Reading } from "./data";
import { Action, Head, Stepper } from "./parts";
import { Strokes } from "./strokes";
import { colors, fonts, tight } from "./theme";

type Props = {
  readings: Reading[];
  band: Band;
  onBand: (band: Band) => void;
  onDoctor: () => void;
  onBack: () => void;
};

/** The month at a glance. Slide over the strokes to read each one. */
export function Month({ readings, band, onBand, onDoctor, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [at, setAt] = useState(readings.length - 1);
  const [setting, setSetting] = useState(false);
  const one = readings[at];

  return (
    <View style={[styles.page, { paddingTop: insets.top + 8 }]}>
      <Head title={MONTH} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {one && (
          <View aria-live="polite" style={styles.read}>
            <Text maxFontSizeMultiplier={1.1} style={styles.number}>
              {one.high}
              <Text style={styles.over}> / {one.low}</Text>
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.when}>
              {dayName(one.day)} {one.day} {MONTH}, {one.part}, pulse {one.pulse}
            </Text>
          </View>
        )}
        <Strokes
          readings={readings}
          band={band}
          at={at}
          high={Math.min(Math.max(height * 0.3, 170), 290)}
          onPick={setAt}
        />
        <View style={styles.key}>
          <View style={[styles.dot, { backgroundColor: colors.blue }]} />
          <Text maxFontSizeMultiplier={1.2} style={styles.keyText}>
            Morning
          </Text>
          <View style={[styles.dot, { backgroundColor: colors.clay }]} />
          <Text maxFontSizeMultiplier={1.2} style={styles.keyText}>
            Evening
          </Text>
        </View>

        <View style={styles.band}>
          <View style={styles.bandHead}>
            <Text maxFontSizeMultiplier={1.3} style={styles.bandText}>
              Your doctor's band, {band.low} to {band.high}
            </Text>
            <Pressable
              role="button"
              aria-label={setting ? "Close the band setting" : "Change the band"}
              aria-expanded={setting}
              onPress={() => setSetting(!setting)}
              style={({ pressed }) => [styles.change, pressed && { opacity: 0.6 }]}
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.changeText}>
                {setting ? "Done" : "Change"}
              </Text>
            </Pressable>
          </View>
          {setting && (
            <>
              <Stepper
                name="Top"
                value={band.high}
                min={band.low + 10}
                max={180}
                onChange={(high) => onBand({ ...band, high })}
              />
              <Stepper
                name="Bottom"
                value={band.low}
                min={50}
                max={band.high - 10}
                onChange={(low) => onBand({ ...band, low })}
              />
            </>
          )}
        </View>
        <Text style={styles.help}>
          This log does not judge a reading. If one worries you, ask your doctor. If you feel
          unwell, call your emergency number.
        </Text>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Action label="Summary for the doctor" onPress={onDoctor} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: 12 },
  read: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 14 },
  number: {
    ...tight,
    fontFamily: fonts.number,
    fontSize: 68,
    lineHeight: 76,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  over: { fontSize: 40, color: colors.muted },
  when: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.ink },
  key: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  dot: { width: 6, height: 20, borderRadius: 3 },
  keyText: { ...tight, marginRight: 14, fontFamily: fonts.body, fontSize: 16, color: colors.ink },
  band: {
    marginTop: 18,
    marginHorizontal: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  bandHead: { flexDirection: "row", alignItems: "center", minHeight: 56, gap: 8 },
  bandText: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 23,
    color: colors.ink,
  },
  change: { minHeight: 48, minWidth: 64, alignItems: "flex-end", justifyContent: "center" },
  changeText: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.blue },
  help: {
    ...tight,
    paddingHorizontal: 20,
    paddingTop: 14,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.muted,
  },
  foot: { paddingHorizontal: 20, paddingTop: 8 },
});
