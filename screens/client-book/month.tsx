import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Client, type ClientId, MEETINGS, MONTH, TODAY, weekday } from "./data";
import { Face, type Tab, TabBar } from "./parts";
import { colors, fonts, tight } from "./theme";

const LETTERS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const DAYS = Array.from({ length: MONTH.days }, (_, i) => i + 1);
const BUSY = new Set(MEETINGS.map((meeting) => meeting.day));
/** Each day is a full touch target; its colour stays a little inside. */
const INSET = 2;

type Props = {
  day: number;
  clients: Client[];
  onDay: (day: number) => void;
  onClient: (id: ClientId) => void;
  onTab: (tab: Tab) => void;
};

export function Month({ day, clients, onDay, onClient, onTab }: Props) {
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [width, setWidth] = useState(window.width - 12);
  const cell = Math.floor(width / 7);
  const tall = Math.max(44, Math.min(cell, window.height * 0.07));
  const meetings = MEETINGS.filter((meeting) => meeting.day === day);

  return (
    <View style={styles.page}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + (window.height < 640 ? 8 : 20) },
        ]}
      >
        <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.title}>
          {MONTH.name} {MONTH.year}
        </Text>
        <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={styles.grid}>
          {LETTERS.map((letter) => (
            <Text
              key={letter}
              aria-hidden
              maxFontSizeMultiplier={1.2}
              style={[styles.letter, { width: cell }]}
            >
              {letter}
            </Text>
          ))}
          <View style={{ width: cell * MONTH.starts, height: tall }} />
          {DAYS.map((date) => {
            const on = date === day;
            const busy = BUSY.has(date);
            return (
              <Pressable
                key={date}
                role="button"
                aria-pressed={on}
                aria-label={`${weekday(date)} ${date} ${MONTH.name}${busy ? ", meetings" : ""}`}
                onPress={() => onDay(date)}
                style={{ width: cell, height: tall, padding: INSET }}
              >
                <View
                  style={[
                    styles.day,
                    busy && { backgroundColor: colors.black },
                    date === TODAY && styles.today,
                    on && styles.on,
                  ]}
                >
                  <Text
                    maxFontSizeMultiplier={1.1}
                    style={[styles.date, busy && !on && { color: colors.onBlack }]}
                  >
                    {date}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View aria-live="polite" style={styles.agenda}>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.dayName}>
            {weekday(day)} {day}
          </Text>
          {meetings.length === 0 && <Text style={styles.what}>No meetings</Text>}
          {meetings.map((meeting) => {
            const client = clients.find((other) => other.id === meeting.client);
            if (!client) return null;
            return (
              <Pressable
                key={meeting.time}
                role="button"
                aria-label={`${meeting.time}, ${client.name}, ${meeting.what}`}
                onPress={() => onClient(client.id)}
                style={({ pressed }) => [styles.meeting, pressed && { opacity: 0.6 }]}
              >
                <Face client={client} ground={colors.stoneLight} />
                <View style={styles.words}>
                  <Text maxFontSizeMultiplier={1.4} style={styles.name}>
                    {client.name}
                  </Text>
                  <Text maxFontSizeMultiplier={1.4} style={styles.what}>
                    {meeting.what}
                  </Text>
                </View>
                <Text maxFontSizeMultiplier={1.2} style={styles.time}>
                  {meeting.time}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <TabBar tab="month" onTab={onTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.black },
  scroll: { flex: 1, backgroundColor: colors.stone },
  content: { flexGrow: 1, paddingHorizontal: 12, paddingBottom: 16 },
  title: {
    ...tight,
    paddingHorizontal: 8,
    fontFamily: fonts.medium,
    fontSize: 38,
    lineHeight: 46,
    letterSpacing: -1.6,
    color: colors.ink,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", marginTop: 12, marginHorizontal: -6 },
  letter: {
    ...tight,
    paddingVertical: 4,
    textAlign: "center",
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.muted,
  },
  day: { flex: 1, alignItems: "center", justifyContent: "center", borderRadius: 12 },
  today: { borderWidth: 2.5, borderColor: colors.lime },
  on: { backgroundColor: colors.lime, borderWidth: 0 },
  date: { ...tight, fontFamily: fonts.medium, fontSize: 18, color: colors.ink },
  agenda: { paddingHorizontal: 8, paddingTop: 24 },
  dayName: {
    ...tight,
    marginBottom: 6,
    fontFamily: fonts.medium,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.7,
    color: colors.ink,
  },
  meeting: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 72 },
  words: { flex: 1, gap: 2 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 17, lineHeight: 22, color: colors.ink },
  what: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 21, color: colors.muted },
  time: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 22,
    letterSpacing: -0.6,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
});
