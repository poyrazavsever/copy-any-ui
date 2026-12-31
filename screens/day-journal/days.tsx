import { Image } from "expo-image";
import { CalendarDays } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Entry, MONTH, QUESTIONS, TODAY, weekday } from "./data";
import { Button, IconButton } from "./parts";
import { look, SignMark } from "./signs";
import { colors, fonts, tight } from "./theme";

type Props = {
  entries: Entry[];
  onWrite: () => void;
  onOpen: (entry: Entry) => void;
  onMonth: () => void;
};

/** Today asks its question first, then the days behind it as a quiet list. */
export function Days({ entries, onWrite, onOpen, onMonth }: Props) {
  const insets = useSafeAreaInsets();
  const written = entries.some((entry) => entry.day === TODAY);

  return (
    <ScrollView
      contentContainerStyle={{ paddingTop: insets.top + 6, paddingBottom: insets.bottom + 28 }}
    >
      <View style={styles.top}>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.month}>
          {MONTH.name}
        </Text>
        <IconButton icon={CalendarDays} label="See the month" onPress={onMonth} />
      </View>

      {!written && (
        <View style={styles.today}>
          <Text maxFontSizeMultiplier={1.1} style={styles.big}>
            {TODAY}
          </Text>
          <Text style={styles.question}>{QUESTIONS[0]}</Text>
          <View style={styles.write}>
            <Button light label="Write today" onPress={onWrite} />
          </View>
        </View>
      )}

      {entries.map((entry) => (
        <Pressable
          key={entry.day}
          role="button"
          aria-label={`${weekday(entry.day)} ${entry.day}, ${look(entry.sign).word}. ${entry.text}`}
          onPress={() => onOpen(entry)}
          style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
        >
          <View style={styles.date}>
            <Text maxFontSizeMultiplier={1.1} style={styles.number}>
              {entry.day}
            </Text>
            <View style={styles.under}>
              <Text maxFontSizeMultiplier={1.2} style={styles.weekday}>
                {weekday(entry.day)}
              </Text>
              <SignMark sign={entry.sign} size={22} />
            </View>
          </View>
          <View style={styles.words}>
            {entry.photo && (
              <Image source={entry.photo.source} alt="" contentFit="cover" style={styles.photo} />
            )}
            <Text numberOfLines={6} style={styles.text}>
              {entry.text}
            </Text>
          </View>
        </Pressable>
      ))}
      {entries.length === 0 && <Text style={styles.none}>Your first day is still empty.</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 22,
    paddingRight: 12,
    marginBottom: 10,
  },
  month: {
    ...tight,
    fontFamily: fonts.pageBold,
    fontSize: 32,
    lineHeight: 42,
    letterSpacing: -0.6,
    color: colors.ink,
  },
  today: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 24, backgroundColor: colors.moss },
  big: {
    ...tight,
    fontFamily: fonts.page,
    fontSize: 124,
    lineHeight: 126,
    letterSpacing: -5,
    color: colors.chalk,
  },
  question: {
    ...tight,
    fontFamily: fonts.page,
    fontSize: 25,
    lineHeight: 32,
    letterSpacing: -0.2,
    color: colors.chalk,
  },
  write: { alignSelf: "flex-start", marginTop: 18 },
  row: { flexDirection: "row", paddingHorizontal: 22, paddingTop: 28 },
  date: { width: 86 },
  number: {
    ...tight,
    fontFamily: fonts.page,
    fontSize: 52,
    lineHeight: 52,
    letterSpacing: -2,
    color: colors.moss,
  },
  under: { flexDirection: "row", alignItems: "center", gap: 6 },
  weekday: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.muted },
  words: { flex: 1, gap: 12, paddingTop: 6 },
  photo: { height: 176, borderRadius: 6 },
  text: { ...tight, fontFamily: fonts.page, fontSize: 19, lineHeight: 27, color: colors.ink },
  none: { ...tight, padding: 22, fontFamily: fonts.page, fontSize: 19, color: colors.muted },
});
