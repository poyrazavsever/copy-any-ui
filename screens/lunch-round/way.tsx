import { Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  along,
  between,
  ME,
  money,
  type Picks,
  type Share,
  STOPS,
  split,
  sum,
  TIMES,
} from "./data";
import { Back, Button, Table } from "./parts";
import { Rim } from "./rim";
import { colors, fonts, tight } from "./theme";

const DOOR = STOPS[STOPS.length - 1]?.at ?? TIMES.ride;

type Props = { picks: Picks; onNew: () => void; onBack: () => void };

/** Where lunch is, and who still pays you back. */
export function WayPage({ picks, onNew, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [here, setHere] = useState(false);
  const [asked, setAsked] = useState(false);
  const [back, setBack] = useState<string[]>([]);

  const shares = split(picks);
  const others = shares.filter((one) => one.who !== ME);
  const owed = sum(others.filter((one) => !back.includes(one.who)));
  const size = Math.min(width * 0.2, height * 0.1, 88);
  // The table ends under the words; on short phones it moves up with them.
  const bottom = insets.top + 8 + 48 + size + 30 + Math.min(height * 0.07, 62);

  const toggle = (who: string) =>
    setBack((now) => (now.includes(who) ? now.filter((one) => one !== who) : [...now, who]));

  return (
    <View style={styles.page}>
      <ScrollView style={{ flex: 1 }} bounces={false} contentContainerStyle={styles.scroll}>
        <View style={{ height: bottom + 74, paddingTop: insets.top + 8 }}>
          <Table width={width} color={colors.olive} bottom={bottom} />
          <View style={styles.head}>
            <Back label="Back" color={colors.white} onPress={onBack} />
            <Text
              role="heading"
              aria-live="polite"
              maxFontSizeMultiplier={1.1}
              style={[styles.title, { fontSize: size, lineHeight: size * 1.04 }]}
            >
              {here ? "It’s here" : `${between(TIMES.ride, DOOR)} min`}
            </Text>
            <Text maxFontSizeMultiplier={1.15} style={styles.note}>
              {here ? `${shares.length} lunches at the door` : `At the office door at ${DOOR}`}
            </Text>
          </View>
          <Rim width={width} bottom={bottom} at={here ? STOPS.length - 1 : along(TIMES.ride)} />
        </View>

        <View style={styles.owed}>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.sum}>
            {owed ? `${money(owed)} to get back` : "Everyone paid you back"}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.paid}>
            {`You paid ${money(sum(shares))} for all ${shares.length}.`}
          </Text>
          {others.map((one) => (
            <Row
              key={one.who}
              share={one}
              done={back.includes(one.who)}
              onPress={() => toggle(one.who)}
            />
          ))}
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        {!here ? (
          <Button word="Lunch is here" onPress={() => setHere(true)} />
        ) : !owed ? (
          <Button word="Start a new round" onPress={onNew} />
        ) : asked ? (
          <Text role="status" maxFontSizeMultiplier={1.2} style={styles.asked}>
            Asked. Tick them off as they pay.
          </Text>
        ) : (
          <Button word={`Ask for ${money(owed)}`} onPress={() => setAsked(true)} />
        )}
      </View>
    </View>
  );
}

function Row({ share, done, onPress }: { share: Share; done: boolean; onPress: () => void }) {
  return (
    <Pressable
      role="checkbox"
      aria-checked={done}
      aria-label={`${share.who} paid you ${money(share.cents)}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[styles.who, done && { color: colors.muted }]}>
        {done ? `${share.who} paid you` : `${share.who} pays you`}
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={[styles.cents, done && { color: colors.muted }]}>
        {money(share.cents)}
      </Text>
      <View style={[styles.box, done && styles.boxDone]}>
        {done && <Check size={18} strokeWidth={3.4} color={colors.white} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
  scroll: { flexGrow: 1, paddingBottom: 12 },
  head: { paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -2.4, color: colors.white },
  note: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.onOlive },
  owed: { paddingTop: 20, paddingHorizontal: 24 },
  sum: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 23,
    lineHeight: 30,
    letterSpacing: -0.4,
    color: colors.ink,
  },
  paid: {
    ...tight,
    marginBottom: 8,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
  row: { minHeight: 52, flexDirection: "row", alignItems: "center", gap: 14 },
  who: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 17, color: colors.ink },
  cents: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 17,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  box: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.muted,
    borderRadius: 10,
  },
  boxDone: { borderColor: colors.olive, backgroundColor: colors.olive },
  foot: { minHeight: 74, justifyContent: "center", paddingTop: 10, paddingHorizontal: 24 },
  asked: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 17,
    textAlign: "center",
    color: colors.olive,
  },
});
