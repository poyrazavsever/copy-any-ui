import { ChevronRight } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Count, clock, type Past, plural, readDate, SAMPLE } from "./data";
import { Line } from "./line";
import { Title } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  count: Count | null;
  past: Past[];
  /** Minutes since midnight. */
  now: number;
  onStart: () => void;
  onMove: () => void;
  onUndo: () => void;
  onDone: () => void;
  onCall: () => void;
};

/** One tap for each movement. It writes down what you felt and never says that it is enough. */
export function CountPage({ count, past, now, onStart, onMove, onUndo, onDone, onCall }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  // On a short phone the page tightens, so the line about calling stays in sight.
  const short = height < 640;
  const number = Math.min(width * 0.4, height * (short ? 0.14 : 0.19));
  const spent = count ? now - count.began : 0;
  const none = !count?.moves.length;

  return (
    <View style={styles.page}>
      <ScrollView
        style={styles.fill}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.inside, { paddingTop: insets.top + 16 }]}
      >
        {count ? (
          <>
            <Text
              aria-live="polite"
              aria-label={plural(count.moves.length, "movement")}
              maxFontSizeMultiplier={1}
              style={[
                styles.number,
                { fontSize: number, lineHeight: number * 0.9, marginLeft: number * -0.05 },
              ]}
            >
              {count.moves.length}
            </Text>
            <Text maxFontSizeMultiplier={1.25} style={styles.since}>
              {count.moves.length === 1 ? "movement" : "movements"} since {clock(count.began)}
            </Text>
            <Line count={count} spent={spent} />
          </>
        ) : (
          <>
            <Title text="Count movements" />
            <Text style={styles.how}>
              Lie on your side or sit somewhere quiet. Tap for each kick, roll or flutter you feel.
            </Text>
          </>
        )}

        <Pressable
          role="button"
          aria-label="Fewer movements than usual, or different? Call your midwife now, do not wait."
          onPress={onCall}
          style={({ pressed }) => [
            styles.warn,
            short && styles.warnShort,
            pressed && { opacity: 0.7 },
          ]}
        >
          <Text style={styles.warnText}>
            Fewer than usual, or different? Call your midwife now, do not wait.
          </Text>
          <ChevronRight size={22} strokeWidth={2} color={colors.plum} />
        </Pressable>

        <Text role="heading" style={styles.head}>
          Earlier counts
        </Text>
        {past.map((one) => (
          <View key={`${one.date} ${one.began}`} style={styles.row}>
            <Text style={styles.day}>
              {one.date === SAMPLE.today ? "Today" : readDate(one.date).short}, {clock(one.began)}
            </Text>
            <Text style={styles.result}>
              {one.moves} in {one.minutes} min
            </Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.foot}>
        <Pressable
          role="button"
          onPress={count ? onMove : onStart}
          style={({ pressed }) => [
            styles.button,
            { height: count ? Math.min(Math.max(height * 0.15, 84), 128) : 64 },
            pressed && { backgroundColor: colors.greenDeep },
          ]}
        >
          <Text maxFontSizeMultiplier={1.2} style={[styles.buttonText, count && styles.buttonBig]}>
            {count ? "It moved" : "Start counting"}
          </Text>
        </Pressable>
        {count && (
          <View style={styles.pair}>
            <Pressable
              role="button"
              aria-disabled={none}
              disabled={none}
              onPress={onUndo}
              style={({ pressed }) => [styles.quiet, (pressed || none) && { opacity: 0.5 }]}
            >
              <Text maxFontSizeMultiplier={1.3} style={styles.quietText}>
                Take one back
              </Text>
            </Pressable>
            <Pressable
              role="button"
              onPress={onDone}
              style={({ pressed }) => [styles.quiet, pressed && { opacity: 0.5 }]}
            >
              <Text maxFontSizeMultiplier={1.3} style={styles.quietText}>
                {none ? "Stop" : "Finish and save"}
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  fill: { flex: 1 },
  inside: { paddingHorizontal: 24, paddingBottom: 20 },
  number: { ...tight, fontFamily: fonts.number, letterSpacing: -4, color: colors.plum },
  since: { ...tight, fontFamily: fonts.title, fontSize: 25, lineHeight: 31, color: colors.plum },
  how: {
    ...tight,
    marginTop: 10,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 25,
    color: colors.muted,
  },
  warn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 24,
    padding: 18,
    borderRadius: 18,
    backgroundColor: colors.peach,
  },
  warnShort: { marginTop: 14, paddingVertical: 10 },
  warnText: {
    ...tight,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 23,
    color: colors.plum,
  },
  head: {
    ...tight,
    marginTop: 26,
    marginBottom: 4,
    fontFamily: fonts.title,
    fontSize: 23,
    lineHeight: 29,
    color: colors.plum,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 4,
    paddingVertical: 11,
  },
  day: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  result: { ...tight, fontFamily: fonts.bold, fontSize: 16, lineHeight: 22, color: colors.plum },
  foot: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 8,
  },
  button: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
    backgroundColor: colors.green,
  },
  buttonText: { ...tight, fontFamily: fonts.bold, fontSize: 19, color: colors.plum },
  buttonBig: { fontFamily: fonts.title, fontSize: 32, lineHeight: 40 },
  pair: { flexDirection: "row", justifyContent: "space-between" },
  quiet: { minHeight: 48, justifyContent: "center", paddingHorizontal: 4 },
  quietText: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.plum },
});
