import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HERE, LINES, type Line } from "./data";
import { LineRow } from "./line-row";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  passed: number;
  /** How long a minute takes on this page. */
  pace: number;
  /** What is left on the ticket, in a word or two. */
  left: string;
  onRide: (line: Line) => void;
  onTicket: () => void;
};

export function Stop({ passed, pace, left, onRide, onTicket }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const title = Math.min(width * 0.132, 58);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        {/* The sign of the stop. */}
        <View style={[styles.sign, { paddingTop: insets.top + Math.max(12, height * 0.024) }]}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.name, { fontSize: title, lineHeight: title * 1.08 }]}
          >
            {HERE.stop}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.side}>
            {HERE.side}
          </Text>
        </View>
        <View style={styles.rows}>
          {LINES.map((line, index) => (
            <LineRow
              key={line.number}
              line={line}
              passed={passed}
              pace={pace}
              ruled={index > 0}
              onPress={() => onRide(line)}
            />
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button word="Ticket" side={left} onPress={onTicket} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  sign: { paddingHorizontal: 20, paddingBottom: 18, backgroundColor: colors.blue },
  name: { ...tight, fontFamily: fonts.huge, letterSpacing: -1.4, color: colors.white },
  side: {
    ...tight,
    marginTop: 4,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 23,
    color: colors.onBlueMuted,
  },
  rows: { flexGrow: 1, justifyContent: "space-evenly", paddingHorizontal: 20 },
  foot: { paddingTop: 12, paddingHorizontal: 20, backgroundColor: colors.paper },
});
