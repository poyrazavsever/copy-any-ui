import { Bus } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type billLines, euro, STAY } from "./data";
import { Button } from "./parts";
import { colors, fonts, radius, tight } from "./theme";

type BillProps = {
  lines: ReturnType<typeof billLines>;
  /** Cents already paid in the app. */
  paid: number;
  onPay: (total: number) => void;
  out: number;
  onOut: (index: number) => void;
};

/** What is left to pay, where it comes from, and how you leave. */
export function Bill({ lines, paid, onPay, out, onOut }: BillProps) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.18, height * 0.09, 80);
  const total = lines.reduce((sum, line) => sum + line.cents, 0);
  const due = total - paid;
  const says =
    due > 0
      ? `to pay for ${STAY.room}`
      : due < 0
        ? "comes back to your card"
        : "left to pay. Thank you.";

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.grow} bounces={false}>
        <View style={[styles.sums, { paddingTop: insets.top + 14 }]}>
          <View
            role="heading"
            aria-live="polite"
            accessible
            aria-label={`${euro(Math.abs(due))} ${says}`}
          >
            <Text
              maxFontSizeMultiplier={1.1}
              style={[styles.total, { fontSize: size, lineHeight: size * 1.06 }]}
            >
              {euro(Math.abs(due))}
            </Text>
            <Text style={styles.says}>{says}</Text>
          </View>
          <View style={styles.lines}>
            {lines.map((line) => (
              <Line key={line.what} what={line.what} note={line.note} sum={euro(line.cents)} />
            ))}
            {paid > 0 && <Line what="Paid" note="With your card" sum={`-${euro(paid)}`} />}
          </View>
        </View>

        <View style={styles.leave}>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
            Check out on {STAY.leaves}
          </Text>
          <View role="radiogroup" aria-label="Check out time" style={styles.times}>
            {STAY.checkOut.map((choice, index) => {
              const chosen = index === out;
              const extra = choice.cents ? `+€${choice.cents / 100}` : "";
              return (
                <Pressable
                  key={choice.time}
                  role="radio"
                  aria-checked={chosen}
                  aria-label={`${choice.time} ${extra}`.trim()}
                  onPress={() => onOut(index)}
                  style={[styles.time, chosen && styles.timeOn]}
                >
                  <Text
                    maxFontSizeMultiplier={1.15}
                    style={[styles.timeWord, chosen && { color: colors.olive }]}
                  >
                    {choice.time}
                  </Text>
                  {extra !== "" && (
                    <Text
                      maxFontSizeMultiplier={1.15}
                      style={[styles.extra, chosen && { color: colors.olive }]}
                    >
                      {extra}
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </View>
          <View style={styles.bus}>
            <Bus size={22} strokeWidth={1.8} color={colors.brass} />
            <Text aria-live="polite" style={styles.busWords}>
              Bus 12 leaves the gate at {STAY.checkOut[out].bus} and reaches the station in 14
              minutes.
            </Text>
          </View>
        </View>
      </ScrollView>
      {due > 0 && (
        <View style={styles.pay}>
          <Button word={`Pay ${euro(due)}`} onPress={() => onPay(total)} />
        </View>
      )}
    </View>
  );
}

function Line({ what, note, sum }: { what: string; note: string; sum: string }) {
  return (
    <View style={styles.line}>
      <View style={styles.words}>
        <Text style={styles.what}>{what}</Text>
        <Text style={styles.note}>{note}</Text>
      </View>
      <Text style={styles.sum}>{sum}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.olive },
  grow: { flexGrow: 1 },
  sums: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 14, backgroundColor: colors.sand },
  total: { ...tight, fontFamily: fonts.serif, letterSpacing: -2, color: colors.ink },
  says: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  lines: { marginTop: 18 },
  line: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  words: { flex: 1, gap: 1 },
  what: { ...tight, fontFamily: fonts.strong, fontSize: 16, lineHeight: 22, color: colors.ink },
  note: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.muted },
  sum: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  leave: {
    gap: 16,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 18,
    backgroundColor: colors.olive,
  },
  title: { ...tight, fontFamily: fonts.serif, fontSize: 27, lineHeight: 33, color: colors.onOlive },
  times: { flexDirection: "row", gap: 8 },
  time: {
    flexGrow: 1,
    flexDirection: "row",
    gap: 7,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.quiet,
    borderRadius: radius,
  },
  timeOn: { backgroundColor: colors.onOlive, borderColor: colors.onOlive },
  timeWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.onOlive },
  extra: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.quiet },
  bus: { flexDirection: "row", gap: 12 },
  busWords: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.onOlive,
  },
  pay: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.edge,
  },
});
