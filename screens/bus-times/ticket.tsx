import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Code } from "./code";
import { clock, euros, plural, TICKET } from "./data";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  /** Minutes the ticket is still good for. */
  left: number;
  until: number;
  /** Tickets bought today. */
  today: number;
  onBuy: () => void;
  onBack: () => void;
};

export function Ticket({ left, until, today, onBuy, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const allDay = today >= TICKET.cap;
  const over = !allDay && left <= 0;
  const big = Math.min(width * 0.235, height * 0.13, 100);
  const code = Math.min(width - 40, height * 0.33, 300);
  const more = TICKET.cap - today;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <View style={[styles.ticket, { paddingTop: insets.top + 4 }]}>
          <Back color={colors.white} onPress={onBack} />
          <Text
            role="heading"
            maxFontSizeMultiplier={1.05}
            style={[styles.left, { fontSize: big, lineHeight: big * 1.06 }]}
          >
            {allDay ? "All day" : over ? "Ran out" : `${left} min`}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.until}>
            {allDay
              ? "Every bus until midnight"
              : over
                ? `It was good until ${clock(until)}`
                : `On every bus until ${clock(until)}`}
          </Text>
          <View style={[styles.code, over && { opacity: 0.25 }]}>
            <Code text={`${TICKET.code}-${today}`} size={code} />
          </View>
        </View>

        <View style={styles.cap}>
          <View aria-hidden style={styles.bars}>
            {Array.from({ length: TICKET.cap }, (_, index) => index).map((one) => (
              <View
                key={one}
                style={[styles.bar, one < today && { backgroundColor: colors.blue }]}
              />
            ))}
          </View>
          <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.paid}>
            {euros(today * TICKET.price)} today, {plural(today, "ticket")}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.rule}>
            {allDay
              ? "That is the most a day can cost."
              : `After ${more === 1 ? "one" : more} more you ride free until midnight.`}
          </Text>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        {allDay ? (
          <Button word="Done" onPress={onBack} />
        ) : (
          <Button word="Buy another" side={euros(TICKET.price)} onPress={onBuy} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  ticket: { paddingHorizontal: 20, paddingBottom: 24, backgroundColor: colors.red },
  left: {
    ...tight,
    marginTop: 4,
    fontFamily: fonts.huge,
    letterSpacing: -3,
    fontVariant: ["tabular-nums"],
    color: colors.white,
  },
  until: {
    ...tight,
    marginTop: 2,
    fontFamily: fonts.strong,
    fontSize: 19,
    lineHeight: 25,
    color: colors.white,
  },
  code: { alignItems: "flex-start", marginTop: 20 },
  cap: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 20, paddingVertical: 18 },
  bars: { flexDirection: "row", gap: 4, marginBottom: 14 },
  bar: { flex: 1, height: 12, backgroundColor: colors.line },
  paid: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 21,
    lineHeight: 27,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  rule: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  foot: { paddingHorizontal: 20 },
});
