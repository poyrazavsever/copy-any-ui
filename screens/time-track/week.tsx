import { Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CLIENTS, type ClientId, clock, EARLIER, euros, money, type Piece } from "./data";
import { Button, Head } from "./parts";
import { Tape } from "./tape";
import { colors, fonts, tight } from "./theme";

type Props = { pieces: Piece[]; running: boolean; onBack: () => void };

/** All lengths of the week laid end to end on one tape, each with what it is worth. */
export function Week({ pieces, running, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [out, setOut] = useState<ClientId[]>([]);
  const [done, setDone] = useState(false);

  const rows = CLIENTS.map((client) => {
    const today = pieces.filter((one) => one.who === client.id);
    const minutes = EARLIER[client.id] + today.reduce((all, one) => all + one.end - one.start, 0);
    return { ...client, minutes, cents: money(minutes, client.rate) };
  }).sort((a, b) => b.minutes - a.minutes);
  const taken = rows.filter((row) => !out.includes(row.id));
  const total = rows.reduce((all, row) => all + row.minutes, 0);
  const least = Math.min(...rows.map((row) => row.minutes));
  // The shortest length still takes two lines of words.
  const scale = Math.max(50 / least, (height - insets.top - insets.bottom - 300) / total);

  const toggle = (id: ClientId) => {
    setDone(false);
    setOut(out.includes(id) ? out.filter((one) => one !== id) : [...out, id]);
  };

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 2, paddingBottom: 18 }}>
        <Head title="This week" onBack={onBack} />
        <View style={styles.head}>
          <Text aria-live="polite" maxFontSizeMultiplier={1} style={styles.sum}>
            {euros(taken.reduce((all, row) => all + row.cents, 0))}
          </Text>
          <Text maxFontSizeMultiplier={1.15} style={styles.note}>
            {`${clock(total)} hours${running ? " finished" : ""}`}
          </Text>
        </View>
        <View style={styles.room}>
          <Tape from={0} to={total} scale={scale} tick={60} every={300} />
          <View style={styles.rows}>
            {rows.map((row) => {
              const on = !out.includes(row.id);
              const words = { color: row.words };
              return (
                <Pressable
                  key={row.id}
                  role="checkbox"
                  aria-checked={on}
                  aria-label={`${row.name}, ${clock(row.minutes)} hours, ${euros(row.cents)}`}
                  onPress={() => toggle(row.id)}
                  style={({ pressed }) => [
                    styles.row,
                    { height: row.minutes * scale - 2, backgroundColor: row.ground },
                    (pressed || !on) && { opacity: 0.45 },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text maxFontSizeMultiplier={1} style={[styles.name, words]}>
                      {row.name}
                    </Text>
                    <Text maxFontSizeMultiplier={1} style={[styles.times, words]}>
                      {`${clock(row.minutes)} × €${row.rate}`}
                    </Text>
                  </View>
                  <Text maxFontSizeMultiplier={1} style={[styles.name, words]}>
                    {euros(row.cents)}
                  </Text>
                  <View style={styles.check}>
                    {on && <Check size={18} strokeWidth={3} color={row.words} />}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {done ? (
          <Text aria-live="polite" maxFontSizeMultiplier={1.1} style={styles.ready}>
            {`${taken.length} invoices are ready to send`}
          </Text>
        ) : (
          <Button
            word={taken.length === 1 ? "Write 1 invoice" : `Write ${taken.length} invoices`}
            off={!taken.length}
            onPress={() => setDone(true)}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.air },
  head: { paddingTop: 6, paddingBottom: 20, paddingHorizontal: 20 },
  sum: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 42,
    lineHeight: 52,
    letterSpacing: -2,
    color: colors.ink,
  },
  note: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  room: { flexDirection: "row" },
  rows: { flex: 1, gap: 2, marginLeft: 6, marginRight: 20 },
  row: { flexDirection: "row", paddingTop: 4, paddingLeft: 14, paddingRight: 12 },
  name: { ...tight, fontFamily: fonts.medium, fontSize: 15, lineHeight: 21 },
  times: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  check: { width: 24, height: 21, alignItems: "flex-end", justifyContent: "center" },
  foot: { flexDirection: "row", paddingTop: 10, paddingHorizontal: 20 },
  ready: {
    ...tight,
    minHeight: 60,
    paddingTop: 18,
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.ink,
  },
});
