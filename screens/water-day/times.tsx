import { Plus, Trash2 } from "lucide-react-native";
import { useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, type Time } from "./data";
import { Mark } from "./mark";
import { Head, IconButton, Toggle } from "./parts";
import { colors, fonts, tight } from "./theme";

const FIRST = 7 * 60;
const LAST = 22 * 60;
const STEP = 15;
/** Marks never come closer than this many pixels, so each can be held. */
const GAP = 46;
const HOURS = [7, 10, 13, 16, 19, 22];

type Props = {
  times: Time[];
  on: boolean;
  onTimes: (times: Time[]) => void;
  onOn: (on: boolean) => void;
  onBack: () => void;
};

/** The day as one line. Each mark on it is a reminder; slide it up or down. */
export function Times({ times, on, onTimes, onOn, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [tall, setTall] = useState(0);
  const [picked, setPicked] = useState(times[1]?.id ?? times[0]?.id ?? "");
  const made = useRef(0);
  const perMinute = Math.max(tall, 1) / (LAST - FIRST);
  const gap = Math.ceil(GAP / perMinute / STEP) * STEP;

  const sorted = [...times].sort((a, b) => a.minutes - b.minutes);
  /** How far one mark may go before it meets the next. */
  const room = (id: string) => {
    const index = sorted.findIndex((one) => one.id === id);
    const before = sorted[index - 1];
    const after = sorted[index + 1];
    return {
      least: before ? before.minutes + gap : FIRST,
      most: after ? after.minutes - gap : LAST,
    };
  };
  const move = (id: string, minutes: number) => {
    const { least, most } = room(id);
    const next = Math.min(Math.max(minutes, least), Math.max(most, least));
    onTimes(times.map((one) => (one.id === id ? { ...one, minutes: next } : one)));
  };

  // A new mark goes in the middle of the widest free stretch.
  const stops = [FIRST - gap, ...sorted.map((one) => one.minutes), LAST + gap];
  const wide = Math.max(...stops.slice(1).map((stop, index) => stop - (stops[index] ?? 0)));
  const after = stops.findIndex((stop, index) => (stops[index + 1] ?? 0) - stop === wide);
  const free = Math.round(((stops[after] ?? FIRST) + wide / 2) / STEP) * STEP;
  const full = wide < gap * 2;
  const add = () => {
    made.current += 1;
    const id = `new${made.current}`;
    onTimes([...times, { id, minutes: free }]);
    setPicked(id);
  };

  return (
    <View
      style={[
        styles.page,
        { paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 14) + 4 },
      ]}
    >
      <View style={styles.top}>
        <View style={{ flex: 1 }}>
          <Head title="Remind me" onBack={onBack} />
        </View>
        <Toggle label="Reminders" on={on} onChange={onOn} />
      </View>

      <View style={styles.day}>
        <View style={styles.line} onLayout={(event) => setTall(event.nativeEvent.layout.height)} />
        {HOURS.map((hour) => (
          <Text
            key={hour}
            aria-hidden
            maxFontSizeMultiplier={1.1}
            style={[styles.hour, { top: PAD - 11 + (hour * 60 - FIRST) * perMinute }]}
          >
            {hour}
          </Text>
        ))}
        {tall > 0 &&
          sorted.map((one) => (
            <Mark
              key={one.id}
              time={one}
              on={on}
              picked={one.id === picked}
              top={PAD + (one.minutes - FIRST) * perMinute}
              perMinute={perMinute}
              step={STEP}
              {...room(one.id)}
              onPick={() => setPicked(one.id)}
              onMove={(minutes) => move(one.id, minutes)}
            >
              <IconButton
                icon={Trash2}
                label={`Remove ${clock(one.minutes)}`}
                onPress={() => onTimes(times.filter((other) => other.id !== one.id))}
              />
            </Mark>
          ))}
      </View>

      <Pressable
        role="button"
        aria-disabled={full}
        disabled={full}
        onPress={add}
        style={({ pressed }) => [styles.add, full && styles.full, pressed && { opacity: 0.8 }]}
      >
        <Plus size={22} color={full ? colors.muted : colors.white} />
        <Text maxFontSizeMultiplier={1.3} style={[styles.addText, full && { color: colors.muted }]}>
          {full ? "The day is full" : "Add a time"}
        </Text>
      </Pressable>
    </View>
  );
}

const PAD = 34;

const styles = StyleSheet.create({
  page: { flex: 1 },
  top: { flexDirection: "row", alignItems: "center" },
  day: { flex: 1 },
  line: {
    position: "absolute",
    top: PAD,
    bottom: PAD,
    left: 83,
    width: 6,
    borderRadius: 3,
    backgroundColor: colors.water,
  },
  hour: {
    ...tight,
    position: "absolute",
    left: 16,
    width: 36,
    textAlign: "right",
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
  add: {
    minHeight: 58,
    marginHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 29,
    backgroundColor: colors.sea,
  },
  full: { backgroundColor: colors.empty },
  addText: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.white },
});
