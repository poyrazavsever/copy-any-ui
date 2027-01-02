import { Minus, Plus, Wrench } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  dayText,
  fullRange,
  type JobId,
  MODES,
  type ModeId,
  nextJob,
  nextTime,
  rangeLeft,
  SCOOTER,
  WEIGHT,
} from "./data";
import { Button } from "./parts";
import { FRAME, Scooter } from "./scooter";
import { colors, fonts, tight } from "./theme";

type Props = {
  mode: ModeId;
  rider: number;
  locked: boolean;
  done: JobId[];
  onMode: (mode: ModeId) => void;
  onRider: (kilos: number) => void;
  onLock: () => void;
  onCare: () => void;
};

export function Ride({ mode, rider, locked, done, onMode, onRider, onLock, onCare }: Props) {
  const insets = useSafeAreaInsets();
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const fold = useSharedValue(locked ? 1 : 0);
  const now = MODES.find((one) => one.id === mode) ?? MODES[0];
  const job = nextJob(done);
  if (!now) return null;

  const left = rangeLeft(now, rider, SCOOTER.charge);
  const width = Math.min(room.width, (room.height / FRAME.high) * FRAME.wide);
  const scale = width / FRAME.wide;
  const size = 158 * scale;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 6 }]}>
        <View style={styles.top}>
          <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.name}>
            {SCOOTER.name}
          </Text>
          <Pressable
            role="button"
            aria-label={`Care. Next: ${job.name}, ${dayText(nextTime(job, done))}`}
            onPress={onCare}
            style={({ pressed }) => [styles.care, pressed && { opacity: 0.6 }]}
          >
            <Wrench size={19} strokeWidth={2.4} color={colors.yellow} />
            <Text maxFontSizeMultiplier={1.3} style={styles.careText}>
              {job.name} {dayText(nextTime(job, done))}
            </Text>
          </Pressable>
        </View>

        <View style={styles.room} onLayout={(event) => setRoom(event.nativeEvent.layout)}>
          {width > 0 && (
            <View style={{ width }}>
              <Scooter width={width} charge={SCOOTER.charge} fold={fold} tyre={colors.night} />
              {/* The range stands on the deck, where the rider would. Folded, it makes room. */}
              <View
                accessible
                aria-live="polite"
                aria-label={`${left} kilometres left`}
                style={[
                  styles.range,
                  { left: 142 * scale, bottom: (FRAME.high - (locked ? 226 : 284)) * scale },
                ]}
              >
                <Text
                  allowFontScaling={false}
                  style={[styles.figure, { fontSize: size, lineHeight: size * 0.86 }]}
                >
                  {left}
                </Text>
                <Text
                  allowFontScaling={false}
                  style={[styles.unit, { fontSize: size * 0.2, lineHeight: size * 0.3 }]}
                >
                  km
                </Text>
              </View>
            </View>
          )}
        </View>

        <View role="radiogroup" aria-label="Speed mode" style={styles.modes}>
          {MODES.map((one) => {
            const on = one.id === mode;
            return (
              <Pressable
                key={one.id}
                role="radio"
                aria-checked={on}
                aria-label={`${one.name}, up to ${one.speed} kilometres an hour`}
                onPress={() => onMode(one.id)}
                style={({ pressed }) => [
                  styles.mode,
                  on && { backgroundColor: colors.white },
                  pressed && !on && { opacity: 0.6 },
                ]}
              >
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.modeName, on && { color: colors.cobalt }]}
                >
                  {one.name}
                </Text>
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.speed, on && { color: colors.cobalt }]}
                >
                  {one.speed} km/h
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.weight}>
          <View style={styles.words}>
            <Text maxFontSizeMultiplier={1.3} aria-live="polite" style={styles.rider}>
              Rider {rider} kg
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.rule}>
              {fullRange(now, rider)} km on a full charge. Each 5{"\u00a0"}kg more takes 1{"\u00a0"}
              km off.
            </Text>
          </View>
          <Step
            label="5 kilos less"
            off={rider <= WEIGHT.from}
            onPress={() => onRider(rider - WEIGHT.step)}
          />
          <Step
            label="5 kilos more"
            more
            off={rider >= WEIGHT.to}
            onPress={() => onRider(rider + WEIGHT.step)}
          />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button text={locked ? "Unlock" : "Lock"} onPress={onLock} />
      </View>
    </View>
  );
}

type StepProps = { label: string; more?: boolean; off: boolean; onPress: () => void };

function Step({ label, more, off, onPress }: StepProps) {
  const Icon = more ? Plus : Minus;
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.step, (off || pressed) && { opacity: 0.45 }]}
    >
      <Icon size={22} strokeWidth={2.6} color={colors.white} />
    </Pressable>
  );
}

const text = { ...tight, color: colors.white };
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cobalt },
  scroll: { flexGrow: 1, paddingHorizontal: 22 },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  name: { ...text, fontFamily: fonts.bold, fontSize: 21 },
  care: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 48 },
  careText: { ...text, fontFamily: fonts.bold, fontSize: 15 },
  // Without a smallest height the scooter would vanish on a short phone with large text.
  room: {
    flex: 1,
    minHeight: 210,
    marginHorizontal: -14,
    alignItems: "center",
    justifyContent: "center",
  },
  range: { position: "absolute", flexDirection: "row", alignItems: "flex-end", gap: 6 },
  figure: { ...text, fontFamily: fonts.heavy, letterSpacing: -5 },
  unit: { ...text, fontFamily: fonts.bold },
  modes: { flexDirection: "row", padding: 5, backgroundColor: colors.cobaltDeep, borderRadius: 20 },
  mode: {
    flex: 1,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 15,
  },
  modeName: { ...text, fontFamily: fonts.bold, fontSize: 17, lineHeight: 22 },
  speed: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 18, color: colors.onCobalt },
  weight: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 16 },
  words: { flex: 1, gap: 2 },
  rider: { ...text, fontFamily: fonts.bold, fontSize: 17, lineHeight: 22 },
  rule: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.onCobalt },
  step: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cobaltDeep,
    borderRadius: 15,
  },
  foot: { paddingHorizontal: 22, paddingTop: 4 },
});
