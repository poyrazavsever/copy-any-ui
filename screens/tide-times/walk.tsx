import { Minus, Plus } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Bowl } from "./bowl";
import { clock, DAY, DAYS, long, PLACE, walkOn } from "./data";
import { IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

const SPARE = [15, 30, 45];
const STEP = 10;

type Props = {
  day: number;
  spare: number;
  onSpare: (minutes: number) => void;
  onBack: () => void;
};

export function WalkPage({ day, spare, onSpare, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const open = walkOn(day);
  // Not before the path is dry, on a round ten minutes. Today that is not before now either.
  const now = day === PLACE.today ? day * DAY + PLACE.now : 0;
  const earliest = open ? Math.ceil(Math.max(open.from, now) / STEP) * STEP : 0;
  const [wish, setWish] = useState(earliest + STEP);
  const title = Math.min(width * 0.27, height * 0.15, 112);
  if (!open) return null;

  const home = open.to - spare;
  const turn = home - PLACE.cross;
  // Leave so late and there is no time on the island at all.
  const latest = Math.floor((turn - PLACE.cross) / STEP) * STEP;
  const leave = Math.min(latest, Math.max(earliest, wish));
  const stay = turn - leave - PLACE.cross;

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 6 }}
      bounces={false}
    >
      <View style={styles.side}>
        <IconButton label="Back" color={colors.ink} onPress={onBack} />
        <Text maxFontSizeMultiplier={1.15} style={styles.lead}>
          {DAYS[day]}, leave the island by
        </Text>
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1}
          style={[styles.title, { fontSize: title, lineHeight: title * 1.12 }]}
        >
          {clock(turn)}
        </Text>
        <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.words}>
          {stay > 0 ? `${long(stay)} on ${PLACE.island}` : "Only time to turn round"}, back on shore
          at {clock(home)}.
        </Text>
      </View>
      <View style={styles.picture}>
        <Bowl
          width={width}
          height={Math.max(150, height * 0.24)}
          open={open}
          leave={leave}
          turn={turn}
          home={home}
        />
      </View>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.row}>
          <Text maxFontSizeMultiplier={1.15} style={styles.name}>
            Leave shore
          </Text>
          <View style={styles.stepper}>
            <Step
              label="Leave earlier"
              off={leave <= earliest}
              onPress={() => setWish(leave - STEP)}
            >
              <Minus size={22} color={colors.foam} />
            </Step>
            <Text aria-live="polite" maxFontSizeMultiplier={1.1} style={styles.time}>
              {clock(leave)}
            </Text>
            <Step label="Leave later" off={leave >= latest} onPress={() => setWish(leave + STEP)}>
              <Plus size={22} color={colors.foam} />
            </Step>
          </View>
        </View>
        <View style={styles.row}>
          <Text maxFontSizeMultiplier={1.15} style={styles.name}>
            Time to spare
          </Text>
          <View role="radiogroup" aria-label="Time to spare" style={styles.spare}>
            {SPARE.map((minutes) => (
              <Pressable
                key={minutes}
                role="radio"
                aria-checked={minutes === spare}
                aria-label={`${minutes} minutes`}
                onPress={() => onSpare(minutes)}
                style={[styles.choice, minutes === spare && { backgroundColor: colors.yellow }]}
              >
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.choiceWord, minutes === spare && { color: colors.ink }]}
                >
                  {minutes}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
        <Text maxFontSizeMultiplier={1.25} style={styles.warn}>
          Sample numbers. Wind can bring the sea in early, so check the official tide table before
          you go.
        </Text>
      </View>
    </ScrollView>
  );
}

type StepProps = { label: string; off: boolean; onPress: () => void; children: React.ReactNode };

function Step({ label, off, onPress, children }: StepProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.step, (off || pressed) && { opacity: 0.45 }]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.yellow },
  side: { paddingHorizontal: 24 },
  lead: { ...tight, fontFamily: fonts.medium, fontSize: 18, marginTop: 8, color: colors.ink },
  title: {
    ...tight,
    fontFamily: fonts.strong,
    letterSpacing: -5,
    marginLeft: -4,
    color: colors.ink,
  },
  words: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 26, color: colors.ink },
  picture: { flexGrow: 1, justifyContent: "flex-end", marginTop: 16 },
  foot: { gap: 12, paddingTop: 16, paddingHorizontal: 24, backgroundColor: colors.night },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  name: { ...tight, flexShrink: 1, fontFamily: fonts.medium, fontSize: 17, color: colors.foam },
  stepper: {
    width: 168,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  step: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.deep,
    borderRadius: 14,
  },
  time: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 20,
    fontVariant: ["tabular-nums"],
    color: colors.foam,
  },
  spare: { width: 168, flexDirection: "row", backgroundColor: colors.deep, borderRadius: 14 },
  choice: { flex: 1, height: 48, alignItems: "center", justifyContent: "center", borderRadius: 14 },
  choiceWord: { ...tight, fontFamily: fonts.medium, fontSize: 17, color: colors.foam },
  warn: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.onDeep },
});
