import { Image } from "expo-image";
import { ArrowLeft } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Entry, MONTH, type Sign, TODAY, WEEK, weekday } from "./data";
import { IconButton } from "./parts";
import { look, SIGNS, SignMark } from "./signs";
import { colors, fonts, tight } from "./theme";

type Props = {
  entries: Entry[];
  onOpen: (entry: Entry) => void;
  onWrite: () => void;
  onBack: () => void;
};

/** The month as weather. Tap a day to read it, tap a sign to see only its days. */
export function Month({ entries, onOpen, onWrite, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [picked, setPicked] = useState(
    (entries.find((one) => one.photo) ?? entries[0])?.day ?? TODAY,
  );
  const [only, setOnly] = useState<Sign | null>(null);
  const side = width < 360 ? 4 : 14;
  const cell = Math.floor((width - side * 2) / 7);
  const entry = entries.find((one) => one.day === picked);

  return (
    <ScrollView
      contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: insets.bottom + 24 }}
    >
      <View style={styles.back}>
        <IconButton icon={ArrowLeft} label="Back" onPress={onBack} />
      </View>
      <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
        {MONTH.name}
      </Text>
      <Text style={styles.count}>
        {entries.length} {entries.length === 1 ? "day" : "days"} written
      </Text>

      <View style={{ paddingHorizontal: side }}>
        <View aria-hidden style={styles.grid}>
          {WEEK.map((name) => (
            <Text key={name} maxFontSizeMultiplier={1.2} style={[styles.letter, { width: cell }]}>
              {name[0]}
            </Text>
          ))}
        </View>
        <View style={styles.grid}>
          <View style={{ width: cell * MONTH.startsOn }} />
          {Array.from({ length: MONTH.days }, (_, index) => index + 1).map((day) => {
            const sign = entries.find((one) => one.day === day)?.sign;
            const color = sign && look(sign);
            const dim = only !== null && sign !== only;
            return (
              <Pressable
                key={day}
                role="button"
                aria-label={`${weekday(day)} ${day}, ${color ? color.word : "nothing written"}`}
                aria-pressed={day === picked}
                aria-disabled={!sign && day !== TODAY}
                disabled={!sign && day !== TODAY}
                onPress={() => setPicked(day)}
                style={{ width: cell, height: cell, padding: 2 }}
              >
                <View
                  style={[
                    styles.square,
                    color && { backgroundColor: color.color },
                    !sign && day === TODAY && styles.today,
                    dim && { opacity: 0.25 },
                    day === picked && styles.picked,
                  ]}
                >
                  <Text
                    maxFontSizeMultiplier={1.1}
                    style={[styles.day, color && { color: color.onColor }]}
                  >
                    {day}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.signs}>
          {SIGNS.map((one) => {
            const days = entries.filter((other) => other.sign === one.id).length;
            return (
              <Pressable
                key={one.id}
                role="button"
                aria-pressed={only === one.id}
                aria-label={`${one.word}, ${days} ${days === 1 ? "day" : "days"}`}
                onPress={() => setOnly(only === one.id ? null : one.id)}
                style={[styles.sign, only === one.id && { backgroundColor: one.sky }]}
              >
                <SignMark sign={one.id} size={30} />
                <Text maxFontSizeMultiplier={1.2} style={styles.signCount}>
                  {days}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable
        role="button"
        onPress={() => (entry ? onOpen(entry) : onWrite())}
        style={({ pressed }) => [styles.entry, pressed && { opacity: 0.6 }]}
      >
        <Text maxFontSizeMultiplier={1.1} style={styles.number}>
          {picked}
        </Text>
        <View style={styles.words}>
          <Text aria-live="polite" numberOfLines={5} style={styles.text}>
            {entry ? entry.text : "Nothing written yet. Tap to begin."}
          </Text>
          {entry?.photo && (
            <Image source={entry.photo.source} alt="" contentFit="cover" style={styles.photo} />
          )}
        </View>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  back: { paddingLeft: 10 },
  title: {
    ...tight,
    paddingHorizontal: 22,
    fontFamily: fonts.page,
    fontSize: 56,
    lineHeight: 64,
    letterSpacing: -2,
    color: colors.ink,
  },
  count: {
    ...tight,
    paddingHorizontal: 22,
    marginBottom: 20,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.muted,
  },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  letter: {
    ...tight,
    paddingBottom: 6,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.muted,
  },
  square: { flex: 1, borderRadius: 6, alignItems: "center", justifyContent: "center" },
  today: { borderWidth: 2, borderColor: colors.moss },
  picked: { borderWidth: 3, borderColor: colors.ink },
  day: { ...tight, fontFamily: fonts.pageBold, fontSize: 19, color: colors.muted },
  signs: { flexDirection: "row", marginTop: 14 },
  sign: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    borderRadius: 14,
  },
  signCount: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  entry: { flexDirection: "row", gap: 16, paddingHorizontal: 22, paddingTop: 22 },
  number: {
    ...tight,
    fontFamily: fonts.page,
    fontSize: 52,
    lineHeight: 52,
    letterSpacing: -2,
    color: colors.moss,
  },
  words: { flex: 1, gap: 12, paddingTop: 5 },
  photo: { height: 150, borderRadius: 6 },
  text: {
    ...tight,
    fontFamily: fonts.page,
    fontSize: 19,
    lineHeight: 27,
    color: colors.ink,
  },
});
