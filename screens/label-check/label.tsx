import { Trash2 } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { AllergenId } from "./allergens";
import { judge, readLabel, reason } from "./check";
import type { Packet } from "./data";
import { inkOn, PacketShape } from "./packet";
import { Button, IconButton, Sign } from "./parts";
import { colors, fonts, tight } from "./theme";
import { RunningText, readingTime } from "./words";

type Props = {
  packet?: Packet;
  mine: AllergenId[];
  /** Just picked or pasted: read it out word by word. */
  fresh: boolean;
  onPaste: () => void;
  onRemove: () => void;
};

export function LabelPage({ packet, mine, fresh, onPaste, onRemove }: Props) {
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const words = useMemo(() => readLabel(packet?.text ?? ""), [packet?.text]);
  const verdict = judge(words, mine);
  const [reading, setReading] = useState(fresh && !still);
  const size = Math.min(width * 0.125, height * 0.066, 54);

  // Short labels are set large; a long one, or a short phone, gets ordinary text.
  const print = height < 700 || words.length > 45 ? 18 : Math.min(width * 0.056, 24);

  useEffect(() => {
    if (!reading) return;
    const timer = setTimeout(() => setReading(false), readingTime(words));
    return () => clearTimeout(timer);
  }, [reading, words]);

  const empty = !packet || mine.length === 0;
  let says = verdict.fine ? "Nothing found" : "Not for you";
  let why = reason(verdict);
  if (!packet) {
    says = "No label yet";
    why = "Paste the ingredients of something you want to eat.";
  } else if (mine.length === 0) {
    says = "Not checked";
    why = "First choose what you avoid, under Mine.";
  } else if (reading) {
    says = "Reading";
    why = "Looking for yours, word by word.";
  }
  const colour = empty || reading ? colors.ink : verdict.fine ? colors.green : colors.red;

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 14 }]}
        showsVerticalScrollIndicator={false}
      >
        <View aria-live="polite" style={styles.verdict}>
          <View style={styles.row}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.15}
              style={[styles.says, { fontSize: size, lineHeight: size * 1.12, color: colour }]}
            >
              {says}
            </Text>
            {!empty && !reading && <Sign fine={verdict.fine} size={size * 0.86} />}
          </View>
          <Text style={styles.why}>{why}</Text>
          <Text style={styles.always}>Always read the packet itself.</Text>
        </View>

        {packet && (
          <PacketShape kind={packet.kind} colour={packet.colour}>
            <View style={styles.top}>
              <Text
                maxFontSizeMultiplier={1.3}
                style={[styles.name, { color: inkOn(packet.colour) }]}
              >
                {packet.name}
              </Text>
              <IconButton
                icon={Trash2}
                label={`Take ${packet.name} off the shelf`}
                colour={inkOn(packet.colour)}
                onPress={onRemove}
              />
            </View>
            <View style={styles.panel}>
              <RunningText words={words} mine={mine} reading={reading} size={print} />
            </View>
          </PacketShape>
        )}
      </ScrollView>
      <View style={styles.foot}>
        <Button word="Paste a label" onPress={onPaste} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 16 },
  verdict: { paddingBottom: 22 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  says: { ...tight, flexShrink: 1, fontFamily: fonts.display, letterSpacing: -2 },
  why: {
    ...tight,
    marginTop: 6,
    fontFamily: fonts.strong,
    fontSize: 18,
    lineHeight: 25,
    color: colors.ink,
  },
  always: {
    ...tight,
    marginTop: 2,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.muted,
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 20,
    paddingRight: 8,
    paddingTop: 14,
    paddingBottom: 12,
  },
  name: {
    ...tight,
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 27,
    lineHeight: 32,
    letterSpacing: -0.9,
  },
  panel: {
    flexGrow: 1,
    marginHorizontal: 12,
    marginBottom: 14,
    padding: 16,
    backgroundColor: colors.paper,
    borderRadius: 6,
  },
  foot: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 12 },
});
