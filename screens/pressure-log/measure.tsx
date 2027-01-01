import { ChartNoAxesColumn, Keyboard, MoveVertical } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Reading } from "./data";
import { Action, IconButton, Pick, Stepper } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Wheel } from "./wheel";

const HIGH = { min: 70, max: 230 };
const LOW = { min: 40, max: 140 };

type Props = {
  draft: Reading;
  onChange: (reading: Reading) => void;
  onMonth: () => void;
  onSave: () => void;
};

/** Copy the numbers from your monitor: turn them in, or type them. */
export function Measure({ draft, onChange, onMonth, onSave }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [typing, setTyping] = useState(false);
  const [typed, setTyped] = useState({ high: "", low: "" });
  const size = Math.min(width * 0.225, height * 0.12, 96);
  const row = Math.min(size * 1.14, height * 0.122);
  const inside = (value: number, { min, max }: { min: number; max: number }) =>
    value >= min && value <= max;
  const fits = inside(draft.high, HIGH) && inside(draft.low, LOW) && draft.low < draft.high;

  const type = (key: "high" | "low", text: string) => {
    const digits = text.replace(/\D/g, "");
    setTyped({ ...typed, [key]: digits });
    onChange({ ...draft, [key]: Number(digits) });
  };
  const swap = () => {
    // The wheels can only stand on a number they have.
    if (typing)
      onChange({
        ...draft,
        high: Math.min(Math.max(draft.high, HIGH.min), HIGH.max),
        low: Math.min(Math.max(draft.low, LOW.min), LOW.max),
      });
    else setTyped({ high: String(draft.high), low: String(draft.low) });
    setTyping(!typing);
  };

  const columns = [
    { key: "high", name: "Upper", range: HIGH },
    { key: "low", name: "Lower", range: LOW },
  ] as const;

  return (
    <View style={[styles.page, { paddingTop: insets.top + 8 }]}>
      <View style={styles.head}>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          New reading
        </Text>
        <IconButton
          icon={typing ? MoveVertical : Keyboard}
          label={typing ? "Turn the wheels" : "Type the numbers"}
          onPress={swap}
        />
        <IconButton icon={ChartNoAxesColumn} label="Your month" onPress={onMonth} />
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
        <View style={styles.wheels}>
          <View aria-hidden style={[styles.window, { top: 24 + row * 0.75, height: row }]} />
          {columns.map(({ key, name, range }) => (
            <View key={key} style={styles.column}>
              <Text aria-hidden={!typing} maxFontSizeMultiplier={1.2} style={styles.name}>
                {name}
              </Text>
              {typing ? (
                <TextInput
                  aria-label={`${name} number`}
                  value={typed[key]}
                  onChangeText={(text) => type(key, text)}
                  keyboardType="number-pad"
                  maxLength={3}
                  selectTextOnFocus
                  autoFocus={key === "high"}
                  allowFontScaling={false}
                  style={[styles.input, { height: row * 2.5, fontSize: size }]}
                />
              ) : (
                <Wheel
                  label={`${name} number`}
                  value={draft[key]}
                  {...range}
                  size={size}
                  row={row}
                  onChange={(value) => onChange({ ...draft, [key]: value })}
                />
              )}
            </View>
          ))}
        </View>

        <View style={styles.rows}>
          <View style={styles.row}>
            <Stepper
              name="Pulse"
              value={draft.pulse}
              min={30}
              max={200}
              onChange={(pulse) => onChange({ ...draft, pulse })}
            />
          </View>
          <View style={styles.row}>
            <Pick
              label="Time of day"
              options={["morning", "evening"]}
              value={draft.part}
              onChange={(part) => onChange({ ...draft, part })}
            />
          </View>
          <View style={styles.row}>
            <Pick
              label="Arm"
              options={["left arm", "right arm"]}
              value={draft.arm}
              onChange={(arm) => onChange({ ...draft, arm })}
            />
          </View>
          <View style={styles.row}>
            <Pick
              label="Position"
              options={["sitting", "lying down"]}
              value={draft.seat}
              onChange={(seat) => onChange({ ...draft, seat })}
            />
          </View>
        </View>
        <Text style={styles.help}>Feeling unwell now? Call your emergency number.</Text>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {!fits && (
          <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.check}>
            Check both numbers. The upper one is the larger.
          </Text>
        )}
        <Action label="Save reading" off={!fits} onPress={onSave} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  head: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 20 },
  title: { ...tight, flex: 1, fontFamily: fonts.strong, fontSize: 24, color: colors.ink },
  scroll: { flexGrow: 1, justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 18 },
  wheels: { flexDirection: "row", justifyContent: "center" },
  window: {
    position: "absolute",
    left: 0,
    right: 0,
    borderRadius: 20,
    backgroundColor: colors.blueSoft,
  },
  column: { flex: 1 },
  name: {
    ...tight,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.muted,
  },
  input: {
    ...tight,
    padding: 0,
    textAlign: "center",
    fontFamily: fonts.number,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  rows: { paddingTop: 14 },
  row: { borderBottomWidth: 1, borderColor: colors.line, paddingVertical: 3 },
  help: {
    ...tight,
    paddingVertical: 14,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.muted,
  },
  foot: { gap: 10, paddingHorizontal: 20, paddingTop: 6 },
  check: { ...tight, fontFamily: fonts.strong, fontSize: 16, lineHeight: 22, color: colors.ink },
});
