import { Minus, Plus } from "lucide-react-native";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NOW, nameOf, type Place } from "./data";
import { Hours } from "./hours";
import { MainButton } from "./parts";
import { clockChange, inTheWay, invite, nearest, sharedHours, startsIn } from "./plan";
import { colors, fonts, tight } from "./theme";
import { clock, DAY, dateOf, dayOf, longDate, minuteOf, momentOf, weekday } from "./time";

type Props = {
  places: Place[];
  home: Place;
  pick: number;
  onPick: (at: number) => void;
  onPlaces: () => void;
};

/** The hours that suit everyone, on one of the next three days. */
export function MeetPage({ places, home, pick, onPick, onPlaces }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [failed, setFailed] = useState(false);
  const size = Math.min(width * 0.145, height * 0.074, 62);

  const day = dayOf(home.zone, pick);
  const today = dayOf(home.zone, NOW);
  const whole = { from: momentOf(home.zone, day), to: momentOf(home.zone, day + DAY) };
  const shared = sharedHours(places, whole);
  const starts = shared.flatMap(startsIn);
  // Your pick stays what it was; if it does not suit everyone, the closest hour that does is shown.
  const at = nearest(starts, pick);
  const span = shared.find(({ from, to }) => at >= from && at < to);
  const index = starts.indexOf(at);
  const time = (moment: number) => clock(home.zone, moment);
  const blocker = span ? undefined : inTheWay(places, whole);
  const change = clockChange(places, at ?? pick);

  const share = async () => {
    try {
      await Share.share({ message: invite(places, home, at) });
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 14 }]}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.1}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.02 }]}
        >
          {span ? `All awake\n${time(span.from)} to ${time(span.to)}` : "No hour\nsuits everyone"}
        </Text>
        <View role="radiogroup" aria-label="Day" style={styles.days}>
          {[0, 1, 2].map((later) => {
            const one = today + later * DAY;
            const on = one === day;
            return (
              <Pressable
                key={later}
                role="radio"
                aria-checked={on}
                aria-label={longDate(one)}
                onPress={() => onPick(momentOf(home.zone, one, minuteOf(home.zone, pick)))}
                style={({ pressed }) => [styles.day, on && styles.dayOn, pressed && styles.pressed]}
              >
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.dayWord, on && { color: colors.white }]}
                >
                  {`${weekday(one).slice(0, 3)} ${dateOf(one)}`}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Hours places={places} day={whole} shared={shared} starts={starts} at={at} onAt={onPick} />

        {span ? (
          <>
            <View style={styles.pick}>
              <Text aria-live="polite" maxFontSizeMultiplier={1.1} style={styles.time}>
                {time(at)}
              </Text>
              <Step
                label="Half an hour earlier"
                off={index === 0}
                onPress={() => onPick(starts[index - 1])}
              >
                <Minus size={24} color={colors.ink} />
              </Step>
              <Step
                label="Half an hour later"
                off={index === starts.length - 1}
                onPress={() => onPick(starts[index + 1])}
              >
                <Plus size={24} color={colors.ink} />
              </Step>
            </View>
            <Text selectable style={styles.message}>
              {invite(places, home, at)}
            </Text>
          </>
        ) : (
          <Text style={[styles.message, { paddingTop: 20 }]}>
            {blocker
              ? `Without ${nameOf(blocker.place)} the rest of you can talk from ${time(blocker.span.from)} to ${time(blocker.span.to)}.`
              : "Your days hardly meet. Try fewer places at once."}
          </Text>
        )}
        {change !== "" && <Text style={styles.note}>{change}</Text>}
        {failed && (
          <Text role="alert" style={styles.note}>
            Sharing did not work here. Hold the text above to copy it.
          </Text>
        )}
      </ScrollView>
      <View style={styles.foot}>
        {span ? (
          <MainButton word={`Share ${time(at)}`} onPress={share} />
        ) : (
          <MainButton word="Change places" onPress={onPlaces} />
        )}
      </View>
    </View>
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
      style={({ pressed }) => [styles.step, off && { opacity: 0.35 }, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 16 },
  title: { ...tight, fontFamily: fonts.numeral, color: colors.ink },
  days: { flexDirection: "row", gap: 6, marginTop: 14, marginBottom: 22, marginLeft: -14 },
  day: { minHeight: 44, justifyContent: "center", paddingHorizontal: 14 },
  dayOn: { backgroundColor: colors.ink },
  dayWord: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  pressed: { opacity: 0.6 },
  pick: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 18 },
  time: {
    ...tight,
    flex: 1,
    fontFamily: fonts.numeral,
    fontSize: 60,
    lineHeight: 64,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  step: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ground,
  },
  message: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 25,
    color: colors.ink,
  },
  note: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.muted,
  },
  foot: { paddingHorizontal: 20, paddingVertical: 8 },
});
